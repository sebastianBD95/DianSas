use axum::{
    extract::{Request, State},
    middleware::Next,
    response::Response,
    routing::post,
    Json, Router,
};
use chrono::{Duration, Utc};
use jsonwebtoken::{decode, encode, DecodingKey, EncodingKey, Header, Validation};
use serde::{Deserialize, Serialize};
use uuid::Uuid;

use crate::{app_state::AppState, error::{AppError, Result}};

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct Claims {
    pub sub: Uuid,
    pub exp: usize,
}

#[derive(Deserialize)]
struct RegisterBody {
    nombre: String,
    email: String,
    password: String,
}

#[derive(Deserialize)]
struct LoginBody {
    email: String,
    password: String,
}

#[derive(Serialize)]
struct AuthResponse {
    token: String,
    tenant_id: Uuid,
}

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/register", post(register))
        .route("/login", post(login))
}

async fn register(
    State(state): State<AppState>,
    Json(body): Json<RegisterBody>,
) -> Result<Json<AuthResponse>> {
    let hash = bcrypt::hash(&body.password, 12).map_err(|e| AppError::Internal(e.into()))?;

    let id = sqlx::query_scalar::<_, Uuid>(
        "INSERT INTO tenants (nombre, email, password_hash) VALUES ($1, $2, $3) RETURNING id",
    )
    .bind(&body.nombre)
    .bind(&body.email)
    .bind(&hash)
    .fetch_one(&state.pool)
    .await?;

    let token = make_token(id, &state.config)?;
    Ok(Json(AuthResponse { token, tenant_id: id }))
}

async fn login(
    State(state): State<AppState>,
    Json(body): Json<LoginBody>,
) -> Result<Json<AuthResponse>> {
    let row = sqlx::query_as::<_, (Uuid, String)>(
        "SELECT id, password_hash FROM tenants WHERE email = $1 AND activo = true",
    )
    .bind(&body.email)
    .fetch_optional(&state.pool)
    .await?
    .ok_or(AppError::Unauthorized)?;

    let valid = bcrypt::verify(&body.password, &row.1).map_err(|e| AppError::Internal(e.into()))?;
    if !valid {
        return Err(AppError::Unauthorized);
    }

    let token = make_token(row.0, &state.config)?;
    Ok(Json(AuthResponse { token, tenant_id: row.0 }))
}

fn make_token(tenant_id: Uuid, config: &crate::config::Config) -> Result<String> {
    let exp = (Utc::now() + Duration::hours(config.jwt_expiry_hours as i64)).timestamp() as usize;
    let claims = Claims { sub: tenant_id, exp };
    encode(
        &Header::default(),
        &claims,
        &EncodingKey::from_secret(config.jwt_secret.as_bytes()),
    )
    .map_err(|e| AppError::Internal(e.into()))
}

pub async fn auth_middleware(
    State(state): State<AppState>,
    mut req: Request,
    next: Next,
) -> std::result::Result<Response, AppError> {
    let token = req
        .headers()
        .get("Authorization")
        .and_then(|v| v.to_str().ok())
        .and_then(|v| v.strip_prefix("Bearer "))
        .ok_or(AppError::Unauthorized)?;

    let data = decode::<Claims>(
        token,
        &DecodingKey::from_secret(state.config.jwt_secret.as_bytes()),
        &Validation::default(),
    )
    .map_err(|_| AppError::Unauthorized)?;

    req.extensions_mut().insert(data.claims);
    Ok(next.run(req).await)
}
