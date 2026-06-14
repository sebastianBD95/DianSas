use axum::{
    body::Body,
    extract::{Extension, Path, Query, State},
    http::{header, Response, StatusCode},
    routing::{get, post},
    Json, Router,
};
use chrono::Utc;
use rust_decimal::Decimal;
use serde::Deserialize;
use serde_json::{json, Value};
use sqlx::PgPool;
use uuid::Uuid;

use crate::{
    app_state::AppState,
    error::{AppError, Result},
    models::{
        cliente::Cliente,
        empresa::Empresa,
        factura::{CreateFactura, CreateFacturaItem, Factura, FacturaConItems, FacturaItem, UpdateFactura},
    },
    routes::{auth::Claims, clientes::verify_empresa_tenant},
    services::{email, facturacion::EmisionPayload, pdf},
};

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/", get(list).post(create))
        .route("/:id", get(get_one).put(update))
        .route("/:id/emitir", post(emitir))
        .route("/:id/pdf", get(get_pdf))
        .route("/:id/anular", post(anular))
}

// ── List ─────────────────────────────────────────────────────────────────────

#[derive(Deserialize)]
struct ListQuery {
    empresa_id: Uuid,
    estado: Option<String>,
    desde: Option<String>,
    hasta: Option<String>,
}

async fn list(
    State(state): State<AppState>,
    Extension(claims): Extension<Claims>,
    Query(q): Query<ListQuery>,
) -> Result<Json<Vec<Factura>>> {
    let rows = sqlx::query_as::<_, Factura>(
        r#"SELECT f.* FROM facturas f
           JOIN empresas e ON e.id = f.empresa_id
           WHERE f.empresa_id = $1 AND e.tenant_id = $2
             AND ($3::text IS NULL OR f.estado = $3)
             AND ($4::timestamptz IS NULL OR f.fecha_emision >= $4::timestamptz)
             AND ($5::timestamptz IS NULL OR f.fecha_emision <= $5::timestamptz)
           ORDER BY f.created_at DESC"#,
    )
    .bind(q.empresa_id)
    .bind(claims.sub)
    .bind(&q.estado)
    .bind(q.desde.as_deref().map(|s| format!("{s}T00:00:00Z")))
    .bind(q.hasta.as_deref().map(|s| format!("{s}T23:59:59Z")))
    .fetch_all(&state.pool)
    .await?;
    Ok(Json(rows))
}

// ── Create (borrador) ─────────────────────────────────────────────────────────

async fn create(
    State(state): State<AppState>,
    Extension(claims): Extension<Claims>,
    Json(body): Json<CreateFactura>,
) -> Result<Json<FacturaConItems>> {
    verify_empresa_tenant(&state.pool, body.empresa_id, claims.sub).await?;

    let (prefijo, consecutivo) = next_consecutivo(&state.pool, body.empresa_id).await?;
    let numero = format!("{}-{}", prefijo, consecutivo);
    let (subtotal, total_iva, total_desc, total) = calcular_totales(&body.items);

    let mut tx = state.pool.begin().await?;

    let factura = sqlx::query_as::<_, Factura>(
        r#"INSERT INTO facturas (
            empresa_id, cliente_id, prefijo, consecutivo, numero,
            fecha_vencimiento, subtotal, total_iva, total_descuento, total
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *"#,
    )
    .bind(body.empresa_id)
    .bind(body.cliente_id)
    .bind(&prefijo)
    .bind(consecutivo)
    .bind(&numero)
    .bind(body.fecha_vencimiento)
    .bind(subtotal)
    .bind(total_iva)
    .bind(total_desc)
    .bind(total)
    .fetch_one(&mut *tx)
    .await?;

    let items = insert_items(&mut tx, factura.id, &body.items).await?;
    tx.commit().await?;

    Ok(Json(FacturaConItems { factura, items }))
}

// ── Get one ───────────────────────────────────────────────────────────────────

async fn get_one(
    State(state): State<AppState>,
    Extension(claims): Extension<Claims>,
    Path(id): Path<Uuid>,
) -> Result<Json<FacturaConItems>> {
    let factura = fetch_factura_for_tenant(&state.pool, id, claims.sub).await?;
    let items = fetch_items(&state.pool, id).await?;
    Ok(Json(FacturaConItems { factura, items }))
}

// ── Update (borrador only) ────────────────────────────────────────────────────

async fn update(
    State(state): State<AppState>,
    Extension(claims): Extension<Claims>,
    Path(id): Path<Uuid>,
    Json(body): Json<UpdateFactura>,
) -> Result<Json<FacturaConItems>> {
    let factura = fetch_factura_for_tenant(&state.pool, id, claims.sub).await?;
    if factura.estado != "borrador" {
        return Err(AppError::BadRequest("Solo se pueden editar facturas en borrador".into()));
    }

    let mut tx = state.pool.begin().await?;
    let cliente_id = body.cliente_id.unwrap_or(factura.cliente_id);

    let updated = if let Some(new_items) = &body.items {
        let (subtotal, total_iva, total_desc, total) = calcular_totales(new_items);
        sqlx::query("DELETE FROM factura_items WHERE factura_id = $1")
            .bind(id)
            .execute(&mut *tx)
            .await?;

        let f = sqlx::query_as::<_, Factura>(
            "UPDATE facturas SET cliente_id=$2, fecha_vencimiento=$3, subtotal=$4, total_iva=$5, total_descuento=$6, total=$7, updated_at=now() WHERE id=$1 RETURNING *",
        )
        .bind(id)
        .bind(cliente_id)
        .bind(body.fecha_vencimiento.or(factura.fecha_vencimiento))
        .bind(subtotal)
        .bind(total_iva)
        .bind(total_desc)
        .bind(total)
        .fetch_one(&mut *tx)
        .await?;

        insert_items(&mut tx, id, new_items).await?;
        f
    } else {
        sqlx::query_as::<_, Factura>(
            "UPDATE facturas SET cliente_id=$2, fecha_vencimiento=$3, updated_at=now() WHERE id=$1 RETURNING *",
        )
        .bind(id)
        .bind(cliente_id)
        .bind(body.fecha_vencimiento.or(factura.fecha_vencimiento))
        .fetch_one(&mut *tx)
        .await?
    };

    tx.commit().await?;
    let items = fetch_items(&state.pool, id).await?;
    Ok(Json(FacturaConItems { factura: updated, items }))
}

// ── Emit ──────────────────────────────────────────────────────────────────────
//
// This is the only handler that knows about `state.facturacion`.
// Everything else (PDF, email, file storage) is orthogonal to which DIAN
// backend is active.

async fn emitir(
    State(state): State<AppState>,
    Extension(claims): Extension<Claims>,
    Path(id): Path<Uuid>,
) -> Result<Json<FacturaConItems>> {
    let factura = fetch_factura_for_tenant(&state.pool, id, claims.sub).await?;
    if factura.estado != "borrador" {
        return Err(AppError::BadRequest("La factura ya fue procesada".into()));
    }

    let items = fetch_items(&state.pool, id).await?;
    let empresa = fetch_empresa(&state.pool, factura.empresa_id).await?;
    let cliente = fetch_cliente(&state.pool, factura.cliente_id).await?;

    let tipo_amb: &'static str = if state.config.dian_ambiente == "produccion" { "1" } else { "2" };

    // ── Delegate to the active strategy ──────────────────────────────────────
    let result = state
        .facturacion
        .emitir(EmisionPayload { factura: factura.clone(), empresa: empresa.clone(), cliente: cliente.clone(), items: items.clone(), tipo_amb })
        .await?;

    // ── Store XML locally (only when the strategy produced one) ──────────────
    if let Some(xml) = &result.xml_firmado {
        let _ = save_file(
            &state.config.storage_path,
            &empresa.nit,
            &factura.numero,
            "xml",
            xml.as_bytes(),
        );
    }

    // ── Generate PDF (strategy-agnostic) ─────────────────────────────────────
    let pdf_bytes = pdf::generar(&factura, &empresa, &cliente, &items).unwrap_or_default();
    let pdf_path = save_file(
        &state.config.storage_path,
        &empresa.nit,
        &factura.numero,
        "pdf",
        &pdf_bytes,
    )
    .unwrap_or_default();

    // ── Persist result ────────────────────────────────────────────────────────
    let updated = sqlx::query_as::<_, Factura>(
        r#"UPDATE facturas SET
            cufe = $2, xml_firmado = $3, pdf_path = $4,
            estado = $5, dian_response = $6, dian_error = $7,
            updated_at = now()
           WHERE id = $1 RETURNING *"#,
    )
    .bind(id)
    .bind(&result.cufe)
    .bind(&result.xml_firmado)
    .bind(&pdf_path)
    .bind(result.estado)
    .bind(&result.dian_response)
    .bind(&result.dian_error)
    .fetch_one(&state.pool)
    .await?;

    // ── Send email (strategy-agnostic) ────────────────────────────────────────
    if !pdf_bytes.is_empty() {
        let _ = email::enviar_factura(&updated, &cliente, &pdf_bytes, &state.config).await;
    }

    Ok(Json(FacturaConItems { factura: updated, items }))
}

// ── PDF download ──────────────────────────────────────────────────────────────

async fn get_pdf(
    State(state): State<AppState>,
    Extension(claims): Extension<Claims>,
    Path(id): Path<Uuid>,
) -> std::result::Result<Response<Body>, AppError> {
    let factura = fetch_factura_for_tenant(&state.pool, id, claims.sub).await?;
    let pdf_path = factura.pdf_path.ok_or(AppError::NotFound)?;
    let bytes = std::fs::read(&pdf_path).map_err(|_| AppError::NotFound)?;

    Ok(Response::builder()
        .status(StatusCode::OK)
        .header(header::CONTENT_TYPE, "application/pdf")
        .header(
            header::CONTENT_DISPOSITION,
            format!("attachment; filename=\"{}.pdf\"", factura.numero),
        )
        .body(Body::from(bytes))
        .unwrap())
}

// ── Anular ────────────────────────────────────────────────────────────────────

async fn anular(
    State(state): State<AppState>,
    Extension(claims): Extension<Claims>,
    Path(id): Path<Uuid>,
) -> Result<Json<Value>> {
    let factura = fetch_factura_for_tenant(&state.pool, id, claims.sub).await?;
    if factura.estado == "anulada" {
        return Err(AppError::BadRequest("La factura ya está anulada".into()));
    }

    sqlx::query("UPDATE facturas SET estado = 'anulada', updated_at = now() WHERE id = $1")
        .bind(id)
        .execute(&state.pool)
        .await?;

    Ok(Json(json!({ "mensaje": "Factura anulada" })))
}

// ── Private helpers ───────────────────────────────────────────────────────────

fn calcular_totales(items: &[CreateFacturaItem]) -> (Decimal, Decimal, Decimal, Decimal) {
    let hundred: Decimal = "100".parse().unwrap();
    let default_iva: Decimal = "19.00".parse().unwrap();

    let (mut subtotal, mut total_iva, mut total_desc) =
        (Decimal::ZERO, Decimal::ZERO, Decimal::ZERO);

    for item in items {
        let desc = item.descuento.unwrap_or(Decimal::ZERO);
        let base = item.cantidad * item.precio_unitario - desc;
        let iva = base * item.porcentaje_iva.unwrap_or(default_iva) / hundred;
        subtotal += base;
        total_iva += iva;
        total_desc += desc;
    }

    (subtotal, total_iva, total_desc, subtotal + total_iva)
}

async fn insert_items(
    tx: &mut sqlx::Transaction<'_, sqlx::Postgres>,
    factura_id: Uuid,
    items: &[CreateFacturaItem],
) -> Result<Vec<FacturaItem>> {
    let hundred: Decimal = "100".parse().unwrap();
    let default_iva: Decimal = "19.00".parse().unwrap();
    let mut result = Vec::with_capacity(items.len());

    for (i, item) in items.iter().enumerate() {
        let desc = item.descuento.unwrap_or(Decimal::ZERO);
        let pct = item.porcentaje_iva.unwrap_or(default_iva);
        let base = item.cantidad * item.precio_unitario - desc;
        let iva = base * pct / hundred;

        let row = sqlx::query_as::<_, FacturaItem>(
            r#"INSERT INTO factura_items
               (factura_id, producto_id, descripcion, cantidad, precio_unitario,
                porcentaje_iva, valor_iva, descuento, total_linea, orden)
               VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *"#,
        )
        .bind(factura_id)
        .bind(item.producto_id)
        .bind(&item.descripcion)
        .bind(item.cantidad)
        .bind(item.precio_unitario)
        .bind(pct)
        .bind(iva)
        .bind(desc)
        .bind(base + iva)
        .bind((i + 1) as i32)
        .fetch_one(&mut **tx)
        .await?;
        result.push(row);
    }
    Ok(result)
}

async fn next_consecutivo(pool: &PgPool, empresa_id: Uuid) -> Result<(String, i32)> {
    sqlx::query_as::<_, (String, i32)>(
        "UPDATE empresas SET consecutivo_actual = consecutivo_actual + 1 WHERE id = $1 RETURNING prefijo_factura, consecutivo_actual",
    )
    .bind(empresa_id)
    .fetch_one(pool)
    .await
    .map_err(Into::into)
}

async fn fetch_factura_for_tenant(pool: &PgPool, id: Uuid, tenant_id: Uuid) -> Result<Factura> {
    sqlx::query_as::<_, Factura>(
        r#"SELECT f.* FROM facturas f
           JOIN empresas e ON e.id = f.empresa_id
           WHERE f.id = $1 AND e.tenant_id = $2"#,
    )
    .bind(id)
    .bind(tenant_id)
    .fetch_optional(pool)
    .await?
    .ok_or(AppError::NotFound)
}

async fn fetch_items(pool: &PgPool, factura_id: Uuid) -> Result<Vec<FacturaItem>> {
    sqlx::query_as::<_, FacturaItem>(
        "SELECT * FROM factura_items WHERE factura_id = $1 ORDER BY orden",
    )
    .bind(factura_id)
    .fetch_all(pool)
    .await
    .map_err(Into::into)
}

async fn fetch_empresa(pool: &PgPool, id: Uuid) -> Result<Empresa> {
    sqlx::query_as::<_, Empresa>("SELECT * FROM empresas WHERE id = $1")
        .bind(id)
        .fetch_one(pool)
        .await
        .map_err(Into::into)
}

async fn fetch_cliente(pool: &PgPool, id: Uuid) -> Result<Cliente> {
    sqlx::query_as::<_, Cliente>("SELECT * FROM clientes WHERE id = $1")
        .bind(id)
        .fetch_one(pool)
        .await
        .map_err(Into::into)
}

/// Saves `bytes` to `{storage}/{nit}/{year}/{month}/{nombre}.{ext}`.
/// Returns the full path on success.
fn save_file(storage: &str, nit: &str, nombre: &str, ext: &str, bytes: &[u8]) -> Result<String> {
    if bytes.is_empty() {
        return Ok(String::new());
    }
    let now = Utc::now();
    let dir = format!("{}/{}/{}/{}", storage, nit, now.format("%Y"), now.format("%m"));
    std::fs::create_dir_all(&dir).map_err(|e| AppError::Internal(e.into()))?;
    let path = format!("{}/{}.{}", dir, nombre, ext);
    std::fs::write(&path, bytes).map_err(|e| AppError::Internal(e.into()))?;
    Ok(path)
}
