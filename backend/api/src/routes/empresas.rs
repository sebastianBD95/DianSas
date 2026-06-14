use axum::{
    extract::{Extension, Path, State},
    routing::get,
    Json, Router,
};
use uuid::Uuid;

use crate::{
    app_state::AppState,
    error::{AppError, Result},
    models::empresa::{CreateEmpresa, Empresa, UpdateEmpresa},
    routes::auth::Claims,
};

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/", get(list).post(create))
        .route("/:id", get(get_one).put(update))
}

async fn list(
    State(state): State<AppState>,
    Extension(claims): Extension<Claims>,
) -> Result<Json<Vec<Empresa>>> {
    let rows = sqlx::query_as::<_, Empresa>(
        "SELECT * FROM empresas WHERE tenant_id = $1 ORDER BY created_at",
    )
    .bind(claims.sub)
    .fetch_all(&state.pool)
    .await?;
    Ok(Json(rows))
}

async fn create(
    State(state): State<AppState>,
    Extension(claims): Extension<Claims>,
    Json(body): Json<CreateEmpresa>,
) -> Result<Json<Empresa>> {
    let row = sqlx::query_as::<_, Empresa>(
        r#"INSERT INTO empresas (
            tenant_id, nit, digito_verificacion, razon_social, nombre_comercial,
            tipo_persona, regimen_fiscal, tipo_documento, direccion,
            municipio_codigo, departamento, telefono, email,
            prefijo_factura, resolucion_dian, resolucion_desde,
            resolucion_hasta, resolucion_fecha
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)
        RETURNING *"#,
    )
    .bind(claims.sub)
    .bind(&body.nit)
    .bind(&body.digito_verificacion)
    .bind(&body.razon_social)
    .bind(&body.nombre_comercial)
    .bind(&body.tipo_persona)
    .bind(&body.regimen_fiscal)
    .bind(body.tipo_documento.as_deref().unwrap_or("31"))
    .bind(&body.direccion)
    .bind(&body.municipio_codigo)
    .bind(&body.departamento)
    .bind(&body.telefono)
    .bind(&body.email)
    .bind(body.prefijo_factura.as_deref().unwrap_or("FV"))
    .bind(&body.resolucion_dian)
    .bind(body.resolucion_desde)
    .bind(body.resolucion_hasta)
    .bind(body.resolucion_fecha)
    .fetch_one(&state.pool)
    .await?;
    Ok(Json(row))
}

async fn get_one(
    State(state): State<AppState>,
    Extension(claims): Extension<Claims>,
    Path(id): Path<Uuid>,
) -> Result<Json<Empresa>> {
    let row = sqlx::query_as::<_, Empresa>(
        "SELECT * FROM empresas WHERE id = $1 AND tenant_id = $2",
    )
    .bind(id)
    .bind(claims.sub)
    .fetch_optional(&state.pool)
    .await?
    .ok_or(AppError::NotFound)?;
    Ok(Json(row))
}

async fn update(
    State(state): State<AppState>,
    Extension(claims): Extension<Claims>,
    Path(id): Path<Uuid>,
    Json(body): Json<UpdateEmpresa>,
) -> Result<Json<Empresa>> {
    let current = sqlx::query_as::<_, Empresa>(
        "SELECT * FROM empresas WHERE id = $1 AND tenant_id = $2",
    )
    .bind(id)
    .bind(claims.sub)
    .fetch_optional(&state.pool)
    .await?
    .ok_or(AppError::NotFound)?;

    let row = sqlx::query_as::<_, Empresa>(
        r#"UPDATE empresas SET
            razon_social = $3, nombre_comercial = $4, direccion = $5,
            telefono = $6, email = $7, prefijo_factura = $8,
            resolucion_dian = $9, resolucion_desde = $10,
            resolucion_hasta = $11, resolucion_fecha = $12,
            cert_path = $13, cert_password = $14, habilitada_dian = $15
        WHERE id = $1 AND tenant_id = $2 RETURNING *"#,
    )
    .bind(id)
    .bind(claims.sub)
    .bind(body.razon_social.unwrap_or(current.razon_social))
    .bind(body.nombre_comercial.or(current.nombre_comercial))
    .bind(body.direccion.unwrap_or(current.direccion))
    .bind(body.telefono.or(current.telefono))
    .bind(body.email.unwrap_or(current.email))
    .bind(body.prefijo_factura.unwrap_or(current.prefijo_factura))
    .bind(body.resolucion_dian.or(current.resolucion_dian))
    .bind(body.resolucion_desde.or(current.resolucion_desde))
    .bind(body.resolucion_hasta.or(current.resolucion_hasta))
    .bind(body.resolucion_fecha.or(current.resolucion_fecha))
    .bind(body.cert_path.or(current.cert_path))
    .bind(body.cert_password.or(current.cert_password))
    .bind(body.habilitada_dian.unwrap_or(current.habilitada_dian))
    .fetch_one(&state.pool)
    .await?;
    Ok(Json(row))
}
