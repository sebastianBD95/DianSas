//! Factus strategy: delegates the full emission pipeline (UBL, signing, DIAN)
//! to the [Factus](https://factus.com.co) REST API.
//!
//! Factus handles certificate management and DIAN communication on your behalf,
//! which makes it the ideal first-to-market backend while waiting for your own
//! DIAN habilitación.
//!
//! ## Token lifecycle
//! OAuth2 password-grant tokens are cached in memory.  A token is refreshed
//! automatically when it expires (based on the `expires_in` field) or when the
//! API responds with 401.

use async_trait::async_trait;
use super::{EmisionPayload, EmisionResult, FacturacionStrategy};
use crate::{
    config::FactusConfig,
    error::{AppError, Result},
};
use chrono::Utc;
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use std::sync::Arc;
use tokio::sync::Mutex;

// ── Token cache ──────────────────────────────────────────────────────────────

#[derive(Default)]
struct TokenCache {
    token: Option<String>,
    expires_at: Option<chrono::DateTime<Utc>>,
}

impl TokenCache {
    fn is_valid(&self) -> bool {
        match (&self.token, &self.expires_at) {
            (Some(_), Some(exp)) => Utc::now() < *exp - chrono::Duration::seconds(60),
            _ => false,
        }
    }
}

// ── Strategy ─────────────────────────────────────────────────────────────────

pub struct FactusStrategy {
    config: FactusConfig,
    http: reqwest::Client,
    token_cache: Arc<Mutex<TokenCache>>,
}

impl FactusStrategy {
    pub fn new(config: FactusConfig) -> Self {
        Self {
            config,
            http: reqwest::Client::new(),
            token_cache: Arc::new(Mutex::new(TokenCache::default())),
        }
    }

    async fn access_token(&self) -> Result<String> {
        let mut cache = self.token_cache.lock().await;

        if cache.is_valid() {
            return Ok(cache.token.clone().unwrap());
        }

        #[derive(Deserialize)]
        struct TokenResponse {
            access_token: String,
            expires_in: i64,
        }

        let resp = self
            .http
            .post(format!("{}/oauth/token", self.config.base_url))
            .json(&json!({
                "grant_type": "password",
                "client_id": self.config.client_id,
                "client_secret": self.config.client_secret,
                "username": self.config.username,
                "password": self.config.password,
            }))
            .send()
            .await
            .map_err(|e| AppError::DianError(format!("Factus auth: {e}")))?;

        if !resp.status().is_success() {
            let body = resp.text().await.unwrap_or_default();
            return Err(AppError::DianError(format!("Factus auth falló: {body}")));
        }

        let tr: TokenResponse = resp
            .json()
            .await
            .map_err(|e| AppError::DianError(format!("Factus auth parse: {e}")))?;

        cache.expires_at = Some(Utc::now() + chrono::Duration::seconds(tr.expires_in));
        cache.token = Some(tr.access_token.clone());
        Ok(tr.access_token)
    }

    /// POST with automatic token refresh on 401.
    async fn post_json(&self, path: &str, body: &Value) -> Result<Value> {
        let token = self.access_token().await?;
        let url = format!("{}{}", self.config.base_url, path);

        let resp = self
            .http
            .post(&url)
            .bearer_auth(&token)
            .json(body)
            .send()
            .await
            .map_err(|e| AppError::DianError(format!("Factus request: {e}")))?;

        if resp.status() == reqwest::StatusCode::UNAUTHORIZED {
            // Invalidate cache and retry once
            self.token_cache.lock().await.token = None;
            let token2 = self.access_token().await?;
            let resp2 = self
                .http
                .post(&url)
                .bearer_auth(&token2)
                .json(body)
                .send()
                .await
                .map_err(|e| AppError::DianError(format!("Factus retry: {e}")))?;
            return parse_factus_response(resp2).await;
        }

        parse_factus_response(resp).await
    }
}

async fn parse_factus_response(resp: reqwest::Response) -> Result<Value> {
    let status = resp.status();
    let body: Value = resp
        .json()
        .await
        .map_err(|e| AppError::DianError(format!("Factus response parse: {e}")))?;

    if !status.is_success() {
        let msg = body
            .pointer("/message")
            .or_else(|| body.pointer("/errors/0"))
            .and_then(|v| v.as_str())
            .unwrap_or("error desconocido")
            .to_string();
        return Err(AppError::DianError(format!("Factus {status}: {msg}")));
    }

    Ok(body)
}

// ── FacturacionStrategy impl ─────────────────────────────────────────────────

#[async_trait]
impl FacturacionStrategy for FactusStrategy {
    async fn emitir(&self, payload: EmisionPayload) -> Result<EmisionResult> {
        let EmisionPayload { factura, empresa, cliente, items, .. } = &payload;

        let request_body = build_factus_request(&factura, &empresa, &cliente, &items)?;

        let response = self.post_json("/v1/bills/validate", &request_body).await?;

        // Extract CUFE and status from Factus response
        let bill = response.pointer("/data/bill").unwrap_or(&response);

        let cufe = bill
            .get("cufe")
            .and_then(|v| v.as_str())
            .unwrap_or("")
            .to_string();

        let is_valid = bill
            .get("status")
            .and_then(|v| v.as_str())
            .map(|s| s == "Aceptado" || s == "accepted" || s == "1")
            .or_else(|| bill.get("is_valid").and_then(|v| v.as_bool()))
            .unwrap_or(!cufe.is_empty());

        let dian_error = if is_valid {
            None
        } else {
            Some(
                bill.get("errors")
                    .and_then(|v| v.as_str())
                    .unwrap_or("rechazada por DIAN")
                    .to_string(),
            )
        };

        Ok(EmisionResult {
            cufe,
            xml_firmado: None, // Factus holds the signed XML
            estado: if is_valid { "emitida" } else { "rechazada" },
            dian_error,
            dian_response: Some(response),
        })
    }
}

// ── Request builder ──────────────────────────────────────────────────────────

#[derive(Serialize)]
struct FactusRequest {
    document: FactusDocument,
    customer: FactusCustomer,
    items: Vec<FactusItem>,
    withholding_taxes: Vec<Value>,
}

#[derive(Serialize)]
struct FactusDocument {
    document: &'static str,
    numbering_range_id: i32,
    reference_code: String,
    observation: String,
    payment_method_code: &'static str,
    payment_due_date: Option<String>,
    send_email: bool,
}

#[derive(Serialize)]
struct FactusCustomer {
    identification: String,
    dv: Option<String>,
    company: Option<String>,
    trade_name: Option<String>,
    names: String,
    address: Option<String>,
    email: Option<String>,
    phone: Option<String>,
    identification_document_id: u8,
    municipality_id: Option<i32>,
}

#[derive(Serialize)]
struct FactusItem {
    code_reference: String,
    name: String,
    quantity: String,
    discount_rate: String,
    price: String,
    tax_rate: String,
    unit_measure_id: u32,
    standard_code_id: u32,
    is_excluded: u8,
    tribute_id: u8,
}

fn build_factus_request(
    factura: &crate::models::factura::Factura,
    empresa: &crate::models::empresa::Empresa,
    cliente: &crate::models::cliente::Cliente,
    items: &[crate::models::factura::FacturaItem],
) -> Result<Value> {
    let numbering_range_id = empresa
        .resolucion_dian
        .as_deref()
        .and_then(|s| s.parse::<i32>().ok())
        .unwrap_or(0);

    let payment_due_date = factura
        .fecha_vencimiento
        .map(|d| d.format("%Y-%m-%d").to_string());

    let doc = FactusDocument {
        document: "01",
        numbering_range_id,
        reference_code: factura.numero.clone(),
        observation: String::new(),
        payment_method_code: "10",
        payment_due_date,
        send_email: cliente.email.is_some(),
    };

    // Map tipo_documento DIAN codes to Factus identification_document_id
    // DIAN "13"=CC → Factus 3 | DIAN "31"=NIT → Factus 9 | DIAN "22"=passport → Factus 5
    let identification_document_id = match cliente.tipo_documento.as_str() {
        "13" => 3,
        "31" => 9,
        "22" => 5,
        "41" => 11, // pasaporte extranjero
        _ => 3,
    };

    let customer = FactusCustomer {
        identification: cliente.numero_doc.clone(),
        dv: None,
        company: None,
        trade_name: None,
        names: cliente.nombre.clone(),
        address: cliente.direccion.clone(),
        email: cliente.email.clone(),
        phone: cliente.telefono.clone(),
        identification_document_id,
        municipality_id: None, // municipality mapping would need a lookup table
    };

    let factus_items: Vec<FactusItem> = items
        .iter()
        .map(|item| FactusItem {
            code_reference: format!("ITEM-{}", item.id),
            name: item.descripcion.clone(),
            quantity: format!("{}", item.cantidad),
            discount_rate: format!("{:.2}", item.descuento),
            price: format!("{:.2}", item.precio_unitario),
            tax_rate: format!("{:.2}", item.porcentaje_iva),
            unit_measure_id: 70, // 70 = unidad (Factus code for "94" DIAN)
            standard_code_id: 1,
            is_excluded: 0,
            tribute_id: 1, // 1 = IVA
        })
        .collect();

    let req = FactusRequest {
        document: doc,
        customer,
        items: factus_items,
        withholding_taxes: vec![],
    };

    Ok(serde_json::to_value(req).map_err(|e| AppError::Internal(e.into()))?)
}
