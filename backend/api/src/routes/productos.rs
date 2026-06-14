use axum::{
    extract::{Extension, Path, Query, State},
    routing::get,
    Json, Router,
};
use rust_decimal::Decimal;
use serde::Deserialize;
use uuid::Uuid;

use crate::{
    app_state::AppState,
    error::{AppError, Result},
    models::producto::{CreateProducto, Producto, UpdateProducto},
    routes::{auth::Claims, clientes::verify_empresa_tenant},
};

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/", get(list).post(create))
        .route("/:id", get(get_one).put(update))
}

#[derive(Deserialize)]
struct ListQuery {
    empresa_id: Uuid,
}

async fn list(
    State(state): State<AppState>,
    Extension(claims): Extension<Claims>,
    Query(q): Query<ListQuery>,
) -> Result<Json<Vec<Producto>>> {
    let rows = sqlx::query_as::<_, Producto>(
        r#"SELECT p.* FROM productos p
           JOIN empresas e ON e.id = p.empresa_id
           WHERE p.empresa_id = $1 AND e.tenant_id = $2 AND p.activo = true
           ORDER BY p.descripcion"#,
    )
    .bind(q.empresa_id)
    .bind(claims.sub)
    .fetch_all(&state.pool)
    .await?;
    Ok(Json(rows))
}

async fn create(
    State(state): State<AppState>,
    Extension(claims): Extension<Claims>,
    Json(body): Json<CreateProducto>,
) -> Result<Json<Producto>> {
    verify_empresa_tenant(&state.pool, body.empresa_id, claims.sub).await?;

    let default_iva: Decimal = "19.00".parse().unwrap();
    let row = sqlx::query_as::<_, Producto>(
        r#"INSERT INTO productos (empresa_id, codigo, descripcion, unidad_medida, precio_unitario, tipo_impuesto, porcentaje_iva)
           VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *"#,
    )
    .bind(body.empresa_id)
    .bind(&body.codigo)
    .bind(&body.descripcion)
    .bind(body.unidad_medida.as_deref().unwrap_or("94"))
    .bind(body.precio_unitario)
    .bind(body.tipo_impuesto.as_deref().unwrap_or("01"))
    .bind(body.porcentaje_iva.unwrap_or(default_iva))
    .fetch_one(&state.pool)
    .await?;
    Ok(Json(row))
}

async fn get_one(
    State(state): State<AppState>,
    Extension(claims): Extension<Claims>,
    Path(id): Path<Uuid>,
) -> Result<Json<Producto>> {
    let row = sqlx::query_as::<_, Producto>(
        r#"SELECT p.* FROM productos p
           JOIN empresas e ON e.id = p.empresa_id
           WHERE p.id = $1 AND e.tenant_id = $2"#,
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
    Json(body): Json<UpdateProducto>,
) -> Result<Json<Producto>> {
    let current = sqlx::query_as::<_, Producto>(
        r#"SELECT p.* FROM productos p
           JOIN empresas e ON e.id = p.empresa_id
           WHERE p.id = $1 AND e.tenant_id = $2"#,
    )
    .bind(id)
    .bind(claims.sub)
    .fetch_optional(&state.pool)
    .await?
    .ok_or(AppError::NotFound)?;

    let row = sqlx::query_as::<_, Producto>(
        "UPDATE productos SET descripcion=$2, unidad_medida=$3, precio_unitario=$4, tipo_impuesto=$5, porcentaje_iva=$6, activo=$7 WHERE id=$1 RETURNING *",
    )
    .bind(id)
    .bind(body.descripcion.unwrap_or(current.descripcion))
    .bind(body.unidad_medida.unwrap_or(current.unidad_medida))
    .bind(body.precio_unitario.unwrap_or(current.precio_unitario))
    .bind(body.tipo_impuesto.unwrap_or(current.tipo_impuesto))
    .bind(body.porcentaje_iva.unwrap_or(current.porcentaje_iva))
    .bind(body.activo.unwrap_or(current.activo))
    .fetch_one(&state.pool)
    .await?;
    Ok(Json(row))
}
