//! Strategy pattern for electronic invoice emission.
//!
//! Two concrete strategies are available:
//!   - [`DianDirectStrategy`]  — builds UBL XML, calls the signer sidecar, submits via SOAP.
//!   - [`FactusStrategy`]      — delegates everything to the Factus REST API.
//!
//! The active strategy is selected at startup via the `FACTURACION_BACKEND` env var
//! (`"factus"` or `"dian"`, default `"factus"`).

pub mod dian_direct;
pub mod factus;

use async_trait::async_trait;
use crate::{
    error::Result,
    models::{cliente::Cliente, empresa::Empresa, factura::{Factura, FacturaItem}},
};
use serde_json::Value;

// ── Types flowing through the strategy ──────────────────────────────────────

/// Everything a strategy needs to emit a factura.
pub struct EmisionPayload {
    pub factura: Factura,
    pub empresa: Empresa,
    pub cliente: Cliente,
    pub items: Vec<FacturaItem>,
    /// `"1"` = producción, `"2"` = habilitación
    pub tipo_amb: &'static str,
}

/// What the strategy returns on success.
pub struct EmisionResult {
    /// CUFE hex string (computed locally for DianDirect; returned by Factus).
    pub cufe: String,
    /// Signed XML, if produced locally (None for Factus).
    pub xml_firmado: Option<String>,
    /// `"emitida"` or `"rechazada"`
    pub estado: &'static str,
    pub dian_error: Option<String>,
    /// Raw provider response, stored as JSONB.
    pub dian_response: Option<Value>,
}

// ── Trait ────────────────────────────────────────────────────────────────────

/// Strategy interface for DIAN electronic invoice emission.
///
/// Implementations must be `Send + Sync` so they can live in an `Arc` shared
/// across Axum handler tasks.
#[async_trait]
pub trait FacturacionStrategy: Send + Sync {
    async fn emitir(&self, payload: EmisionPayload) -> Result<EmisionResult>;
}
