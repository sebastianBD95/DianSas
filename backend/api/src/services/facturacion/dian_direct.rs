//! Direct DIAN strategy: builds UBL 2.1 XML, signs via the Node.js sidecar,
//! packages in ZIP and submits through the DIAN SOAP `SendBillSync` endpoint.

use async_trait::async_trait;
use super::{EmisionPayload, EmisionResult, FacturacionStrategy};
use crate::{
    config::Config,
    error::Result,
    services::{cufe, dian_client, signer_client, ubl_builder},
};
use serde_json::json;

pub struct DianDirectStrategy {
    pub config: Config,
}

#[async_trait]
impl FacturacionStrategy for DianDirectStrategy {
    async fn emitir(&self, payload: EmisionPayload) -> Result<EmisionResult> {
        let cfg = &self.config;
        let EmisionPayload { factura, empresa, cliente, items, tipo_amb } = &payload;

        // 1. Calculate CUFE
        let fec_fac = factura.fecha_emision.format("%Y-%m-%d").to_string();
        let hor_fac = factura.fecha_emision.format("%H:%M:%S-05:00").to_string();
        let val_fac = format!("{:.2}", factura.subtotal);
        let val_imp1 = format!("{:.2}", factura.total_iva);
        let val_tot = format!("{:.2}", factura.total);

        let cufe_value = cufe::calcular_cufe(&cufe::CufeCampos {
            num_fac: &factura.numero,
            fec_fac: &fec_fac,
            hor_fac: &hor_fac,
            val_fac: &val_fac,
            val_imp1: &val_imp1,
            val_imp2: "0.00",
            val_imp3: "0.00",
            val_tot: &val_tot,
            nit_ofe: &empresa.nit,
            num_adq: &cliente.numero_doc,
            cl_tec: &cfg.dian_clave_tecnica,
            tipo_amb,
        });

        // 2. Build UBL XML
        let xml = ubl_builder::build(
            factura, empresa, cliente, items,
            &cufe_value, &cfg.dian_software_id, tipo_amb,
        );

        // 3. Sign (cert_pem/key_pem empty → signer passes through in dev mode)
        let signed_xml = signer_client::firmar(&cfg.signer_url, &xml, "", "").await?;

        // 4. ZIP + base64
        let zip_b64 = empaquetar_zip(&factura.numero, signed_xml.as_bytes())?;

        // 5. Submit to DIAN
        let filename = format!("{}.zip", factura.numero);
        let dian_resp = dian_client::enviar_factura(&zip_b64, &filename, cfg).await?;

        let (estado, dian_error) = if dian_resp.error_code == "00" || dian_resp.is_valid {
            ("emitida", None)
        } else {
            ("rechazada", Some(dian_resp.error_message.clone()))
        };

        Ok(EmisionResult {
            cufe: cufe_value,
            xml_firmado: Some(signed_xml),
            estado,
            dian_error,
            dian_response: Some(json!({ "raw": dian_resp.raw })),
        })
    }
}

fn empaquetar_zip(nombre: &str, xml_bytes: &[u8]) -> Result<String> {
    use base64::{engine::general_purpose::STANDARD, Engine};
    use std::io::Write as _;
    use zip::write::FileOptions;
    use crate::error::AppError;

    let mut buf = Vec::new();
    {
        let cursor = std::io::Cursor::new(&mut buf);
        let mut zip = zip::ZipWriter::new(cursor);
        zip.start_file(format!("{nombre}.xml"), FileOptions::<()>::default())
            .map_err(|e| AppError::Internal(anyhow::anyhow!(e)))?;
        zip.write_all(xml_bytes).map_err(|e| AppError::Internal(e.into()))?;
        zip.finish().map_err(|e| AppError::Internal(anyhow::anyhow!(e)))?;
    }
    Ok(STANDARD.encode(&buf))
}
