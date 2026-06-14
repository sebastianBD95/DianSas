use crate::error::{AppError, Result};
use crate::models::{cliente::Cliente, empresa::Empresa, factura::{Factura, FacturaItem}};
use std::io::Write as _;
use std::process::Command;
use tempfile::NamedTempFile;

pub fn generar(
    factura: &Factura,
    empresa: &Empresa,
    cliente: &Cliente,
    items: &[FacturaItem],
) -> Result<Vec<u8>> {
    let html = render_html(factura, empresa, cliente, items);

    let mut html_file = NamedTempFile::new()
        .map_err(|e| AppError::Internal(e.into()))?;
    html_file
        .write_all(html.as_bytes())
        .map_err(|e| AppError::Internal(e.into()))?;
    let html_path = html_file.path().to_str().unwrap().to_string();

    let pdf_file = NamedTempFile::new().map_err(|e| AppError::Internal(e.into()))?;
    let pdf_path = pdf_file.path().to_str().unwrap().to_string();

    let output = Command::new("chromium")
        .args([
            "--headless",
            "--no-sandbox",
            "--disable-gpu",
            &format!("--print-to-pdf={pdf_path}"),
            &format!("file://{html_path}"),
        ])
        .output()
        .map_err(|e| AppError::Internal(anyhow::anyhow!("chromium error: {e}")))?;

    if !output.status.success() {
        return Err(AppError::Internal(anyhow::anyhow!(
            "chromium falló: {}",
            String::from_utf8_lossy(&output.stderr)
        )));
    }

    std::fs::read(&pdf_path).map_err(|e| AppError::Internal(e.into()))
}

fn render_html(
    factura: &Factura,
    empresa: &Empresa,
    cliente: &Cliente,
    items: &[FacturaItem],
) -> String {
    let filas = items
        .iter()
        .map(|item| {
            format!(
                "<tr><td>{}</td><td>{}</td><td>{:.2}</td><td>{:.2}</td><td>{:.2}</td></tr>",
                item.descripcion,
                item.cantidad,
                item.precio_unitario,
                item.valor_iva,
                item.total_linea,
            )
        })
        .collect::<Vec<_>>()
        .join("\n");

    format!(
        r#"<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8"/>
  <title>Factura {numero}</title>
  <style>
    body {{ font-family: Arial, sans-serif; margin: 40px; font-size: 12px; }}
    h1 {{ font-size: 18px; }}
    table {{ width: 100%; border-collapse: collapse; margin-top: 20px; }}
    th, td {{ border: 1px solid #ccc; padding: 6px; text-align: left; }}
    th {{ background: #f5f5f5; }}
    .totales {{ margin-top: 20px; text-align: right; }}
  </style>
</head>
<body>
  <h1>FACTURA DE VENTA ELECTRÓNICA</h1>
  <p><strong>Número:</strong> {numero}</p>
  <p><strong>Fecha:</strong> {fecha}</p>
  <p><strong>CUFE:</strong> <small>{cufe}</small></p>
  <hr/>
  <h3>Emisor</h3>
  <p>{razon_social} — NIT: {nit}-{dv}<br/>{direccion}</p>
  <h3>Cliente</h3>
  <p>{nombre_cliente} — Doc: {num_doc}</p>
  <table>
    <thead>
      <tr><th>Descripción</th><th>Cant.</th><th>Precio Unit.</th><th>IVA</th><th>Total</th></tr>
    </thead>
    <tbody>
      {filas}
    </tbody>
  </table>
  <div class="totales">
    <p><strong>Subtotal:</strong> ${subtotal:.2}</p>
    <p><strong>IVA:</strong> ${total_iva:.2}</p>
    <p><strong>Total:</strong> ${total:.2}</p>
  </div>
</body>
</html>"#,
        numero = factura.numero,
        fecha = factura.fecha_emision.format("%Y-%m-%d %H:%M"),
        cufe = factura.cufe.as_deref().unwrap_or(""),
        razon_social = empresa.razon_social,
        nit = empresa.nit,
        dv = empresa.digito_verificacion,
        direccion = empresa.direccion,
        nombre_cliente = cliente.nombre,
        num_doc = cliente.numero_doc,
        filas = filas,
        subtotal = factura.subtotal,
        total_iva = factura.total_iva,
        total = factura.total,
    )
}
