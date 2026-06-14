use crate::config::Config;
use crate::services::facturacion::FacturacionStrategy;
use sqlx::PgPool;
use std::sync::Arc;

/// Shared application state injected into every Axum handler.
#[derive(Clone)]
pub struct AppState {
    pub pool: PgPool,
    pub config: Config,
    /// Active emission strategy — swapped via `FACTURACION_BACKEND` env var.
    pub facturacion: Arc<dyn FacturacionStrategy>,
}
