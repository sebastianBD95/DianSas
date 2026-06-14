use axum::{http::StatusCode, response::{IntoResponse, Response}, Json};
use serde_json::json;
use thiserror::Error;

#[derive(Debug, Error)]
pub enum AppError {
    #[error("No encontrado")]
    NotFound,
    #[error("No autorizado")]
    Unauthorized,
    #[error("Solicitud inválida: {0}")]
    BadRequest(String),
    #[error("Error DIAN: {0}")]
    DianError(String),
    #[error("Error firmador: {0}")]
    SignerError(String),
    #[error("Error base de datos: {0}")]
    DbError(#[from] sqlx::Error),
    #[error("Error interno: {0}")]
    Internal(#[from] anyhow::Error),
}

impl IntoResponse for AppError {
    fn into_response(self) -> Response {
        let (status, message) = match &self {
            AppError::NotFound => (StatusCode::NOT_FOUND, self.to_string()),
            AppError::Unauthorized => (StatusCode::UNAUTHORIZED, self.to_string()),
            AppError::BadRequest(m) => (StatusCode::BAD_REQUEST, m.clone()),
            AppError::DianError(m) => (StatusCode::BAD_GATEWAY, m.clone()),
            AppError::SignerError(m) => (StatusCode::BAD_GATEWAY, m.clone()),
            AppError::DbError(e) => {
                tracing::error!("DB error: {e}");
                (StatusCode::INTERNAL_SERVER_ERROR, "Error de base de datos".into())
            }
            AppError::Internal(e) => {
                tracing::error!("Internal error: {e}");
                (StatusCode::INTERNAL_SERVER_ERROR, "Error interno".into())
            }
        };
        (status, Json(json!({ "error": message }))).into_response()
    }
}

pub type Result<T> = std::result::Result<T, AppError>;
