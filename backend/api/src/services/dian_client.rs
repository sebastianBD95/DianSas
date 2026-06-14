use crate::config::Config;
use crate::error::{AppError, Result};
use serde::Serialize;

#[derive(Debug, Serialize)]
pub struct DianResponse {
    pub error_code: String,
    pub error_message: String,
    pub is_valid: bool,
    pub raw: String,
}

pub async fn enviar_factura(
    zip_b64: &str,
    filename: &str,
    config: &Config,
) -> Result<DianResponse> {
    let soap_body = format!(
        r#"<?xml version="1.0" encoding="UTF-8"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                  xmlns:wcf="http://wcf.dian.colombia">
  <soapenv:Header/>
  <soapenv:Body>
    <wcf:SendBillSync>
      <wcf:fileName>{filename}</wcf:fileName>
      <wcf:contentFile>{zip_b64}</wcf:contentFile>
    </wcf:SendBillSync>
  </soapenv:Body>
</soapenv:Envelope>"#
    );

    let url = if config.dian_ambiente == "produccion" {
        "https://vpfe.dian.gov.co/WcfDianCustomerServices.svc"
    } else {
        "https://vpfe-hab.dian.gov.co/WcfDianCustomerServices.svc"
    };

    let client = reqwest::Client::builder()
        .danger_accept_invalid_certs(false)
        .build()
        .map_err(|e| AppError::DianError(e.to_string()))?;

    let response = client
        .post(url)
        .header("Content-Type", "text/xml; charset=utf-8")
        .header(
            "SOAPAction",
            "http://wcf.dian.colombia/IWcfDianCustomerServices/SendBillSync",
        )
        .body(soap_body)
        .send()
        .await
        .map_err(|e| AppError::DianError(e.to_string()))?;

    let raw = response
        .text()
        .await
        .map_err(|e| AppError::DianError(e.to_string()))?;

    parse_dian_response(raw)
}

fn parse_dian_response(raw: String) -> Result<DianResponse> {
    let is_valid = raw.contains("<b:IsValid>true</b:IsValid>");

    let error_code = extract_between(&raw, "<b:ErrorCode>", "</b:ErrorCode>")
        .unwrap_or_else(|| "00".into());
    let error_message = extract_between(&raw, "<b:ErrorMessage>", "</b:ErrorMessage>")
        .unwrap_or_default();

    Ok(DianResponse {
        is_valid,
        error_code,
        error_message,
        raw,
    })
}

fn extract_between(s: &str, start: &str, end: &str) -> Option<String> {
    let start_idx = s.find(start)? + start.len();
    let end_idx = s[start_idx..].find(end)?;
    Some(s[start_idx..start_idx + end_idx].to_string())
}
