use crate::config::Config;
use crate::error::{AppError, Result};
use crate::models::{cliente::Cliente, factura::Factura};
use base64::{engine::general_purpose::STANDARD, Engine};
use serde_json::json;

pub async fn enviar_factura(
    factura: &Factura,
    cliente: &Cliente,
    pdf_bytes: &[u8],
    config: &Config,
) -> Result<()> {
    if config.resend_api_key.is_empty() {
        tracing::warn!("RESEND_API_KEY no configurada, omitiendo email");
        return Ok(());
    }

    let Some(email_cliente) = &cliente.email else {
        return Ok(());
    };

    let pdf_b64 = STANDARD.encode(pdf_bytes);
    let filename = format!("{}.pdf", factura.numero);

    let body = json!({
        "from": config.email_from,
        "to": [email_cliente],
        "subject": format!("Factura electrónica {}", factura.numero),
        "html": format!(
            "<p>Estimado/a {},</p><p>Adjuntamos su factura electrónica {}.</p>",
            cliente.nombre, factura.numero
        ),
        "attachments": [{
            "filename": filename,
            "content": pdf_b64
        }]
    });

    reqwest::Client::new()
        .post("https://api.resend.com/emails")
        .header("Authorization", format!("Bearer {}", config.resend_api_key))
        .json(&body)
        .send()
        .await
        .map_err(|e| AppError::Internal(e.into()))?;

    Ok(())
}
