use axum::{
    extract::{Extension, Path, Query, State},
    routing::get,
    Json, Router,
};
use serde::Deserialize;
use sqlx::PgPool;
use uuid::Uuid;

use crate::{
    app_state::AppState,
    error::{AppError, Result},
    models::cliente::{Cliente, CreateCliente, UpdateCliente},
    routes::auth::Claims,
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
) -> Result<Json<Vec<Cliente>>> {
    let rows = sqlx::query_as::<_, Cliente>(
        r#"SELECT c.* FROM clientes c
           JOIN empresas e ON e.id = c.empresa_id
           WHERE c.empresa_id = $1 AND e.tenant_id = $2
           ORDER BY c.nombre"#,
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
    Json(body): Json<CreateCliente>,
) -> Result<Json<Cliente>> {
    verify_empresa_tenant(&state.pool, body.empresa_id, claims.sub).await?;

    let row = sqlx::query_as::<_, Cliente>(
        r#"INSERT INTO clientes (empresa_id, tipo_documento, numero_doc, nombre, email, telefono, direccion, municipio_codigo)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *"#,
    )
    .bind(body.empresa_id)
    .bind(&body.tipo_documento)
    .bind(&body.numero_doc)
    .bind(&body.nombre)
    .bind(&body.email)
    .bind(&body.telefono)
    .bind(&body.direccion)
    .bind(&body.municipio_codigo)
    .fetch_one(&state.pool)
    .await?;
    Ok(Json(row))
}

async fn get_one(
    State(state): State<AppState>,
    Extension(claims): Extension<Claims>,
    Path(id): Path<Uuid>,
) -> Result<Json<Cliente>> {
    let row = sqlx::query_as::<_, Cliente>(
        r#"SELECT c.* FROM clientes c
           JOIN empresas e ON e.id = c.empresa_id
           WHERE c.id = $1 AND e.tenant_id = $2"#,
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
    Json(body): Json<UpdateCliente>,
) -> Result<Json<Cliente>> {
    let current = sqlx::query_as::<_, Cliente>(
        r#"SELECT c.* FROM clientes c
           JOIN empresas e ON e.id = c.empresa_id
           WHERE c.id = $1 AND e.tenant_id = $2"#,
    )
    .bind(id)
    .bind(claims.sub)
    .fetch_optional(&state.pool)
    .await?
    .ok_or(AppError::NotFound)?;

    let row = sqlx::query_as::<_, Cliente>(
        "UPDATE clientes SET nombre=$2, email=$3, telefono=$4, direccion=$5, municipio_codigo=$6 WHERE id=$1 RETURNING *",
    )
    .bind(id)
    .bind(body.nombre.unwrap_or(current.nombre))
    .bind(body.email.or(current.email))
    .bind(body.telefono.or(current.telefono))
    .bind(body.direccion.or(current.direccion))
    .bind(body.municipio_codigo.or(current.municipio_codigo))
    .fetch_one(&state.pool)
    .await?;
    Ok(Json(row))
}

/// Shared helper — verifies a given empresa belongs to the calling tenant.
pub async fn verify_empresa_tenant(pool: &PgPool, empresa_id: Uuid, tenant_id: Uuid) -> Result<()> {
    sqlx::query_scalar::<_, Uuid>(
        "SELECT id FROM empresas WHERE id = $1 AND tenant_id = $2",
    )
    .bind(empresa_id)
    .bind(tenant_id)
    .fetch_optional(pool)
    .await?
    .ok_or(AppError::NotFound)?;
    Ok(())
}
