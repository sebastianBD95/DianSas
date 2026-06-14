use crate::error::{AppError, Result};
use serde::{Deserialize, Serialize};

#[derive(Serialize)]
struct SignRequest {
    xml: String,
    cert_pem: String,
    key_pem: String,
}

#[derive(Deserialize)]
struct SignResponse {
    signed_xml: Option<String>,
    error: Option<String>,
}

pub async fn firmar(
    signer_url: &str,
    xml: &str,
    cert_pem: &str,
    key_pem: &str,
) -> Result<String> {
    let client = reqwest::Client::new();
    let url = format!("{}/sign", signer_url);

    let resp = client
        .post(&url)
        .json(&SignRequest {
            xml: xml.to_string(),
            cert_pem: cert_pem.to_string(),
            key_pem: key_pem.to_string(),
        })
        .send()
        .await
        .map_err(|e| AppError::SignerError(e.to_string()))?;

    let body: SignResponse = resp
        .json()
        .await
        .map_err(|e| AppError::SignerError(e.to_string()))?;

    if let Some(err) = body.error {
        return Err(AppError::SignerError(err));
    }

    body.signed_xml
        .ok_or_else(|| AppError::SignerError("Respuesta vacía del firmador".into()))
}
