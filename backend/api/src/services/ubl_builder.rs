use crate::models::{cliente::Cliente, empresa::Empresa, factura::{Factura, FacturaItem}};

pub fn build(
    factura: &Factura,
    empresa: &Empresa,
    cliente: &Cliente,
    items: &[FacturaItem],
    cufe: &str,
    software_id: &str,
    tipo_amb: &str,
) -> String {
    let fecha = factura.fecha_emision.format("%Y-%m-%d").to_string();
    let hora = factura.fecha_emision.format("%H:%M:%S-05:00").to_string();

    let lineas = items
        .iter()
        .enumerate()
        .map(|(i, item)| {
            format!(
                r#"    <cac:InvoiceLine>
      <cbc:ID>{}</cbc:ID>
      <cbc:InvoicedQuantity unitCode="{}">{}</cbc:InvoicedQuantity>
      <cbc:LineExtensionAmount currencyID="COP">{:.2}</cbc:LineExtensionAmount>
      <cac:TaxTotal>
        <cbc:TaxAmount currencyID="COP">{:.2}</cbc:TaxAmount>
        <cac:TaxSubtotal>
          <cbc:TaxableAmount currencyID="COP">{:.2}</cbc:TaxableAmount>
          <cbc:TaxAmount currencyID="COP">{:.2}</cbc:TaxAmount>
          <cac:TaxCategory>
            <cbc:Percent>{}</cbc:Percent>
            <cac:TaxScheme>
              <cbc:ID>01</cbc:ID>
              <cbc:Name>IVA</cbc:Name>
            </cac:TaxScheme>
          </cac:TaxCategory>
        </cac:TaxSubtotal>
      </cac:TaxTotal>
      <cac:Item>
        <cbc:Description>{}</cbc:Description>
      </cac:Item>
      <cac:Price>
        <cbc:PriceAmount currencyID="COP">{:.2}</cbc:PriceAmount>
      </cac:Price>
    </cac:InvoiceLine>"#,
                i + 1,
                "94",
                item.cantidad,
                item.total_linea,
                item.valor_iva,
                item.total_linea,
                item.valor_iva,
                item.porcentaje_iva,
                xml_escape(&item.descripcion),
                item.precio_unitario,
            )
        })
        .collect::<Vec<_>>()
        .join("\n");

    format!(
        r#"<?xml version="1.0" encoding="UTF-8"?>
<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"
         xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2"
         xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2"
         xmlns:ext="urn:oasis:names:specification:ubl:schema:xsd:CommonExtensionComponents-2">
  <ext:UBLExtensions>
    <ext:UBLExtension>
      <ext:ExtensionContent/>
    </ext:UBLExtension>
  </ext:UBLExtensions>
  <cbc:UBLVersionID>UBL 2.1</cbc:UBLVersionID>
  <cbc:CustomizationID>10</cbc:CustomizationID>
  <cbc:ProfileID>DIAN 2.1</cbc:ProfileID>
  <cbc:ProfileExecutionID>{tipo_amb}</cbc:ProfileExecutionID>
  <cbc:ID>{numero}</cbc:ID>
  <cbc:UUID schemeID="{tipo_amb}" schemeName="CUFE-SHA384">{cufe}</cbc:UUID>
  <cbc:IssueDate>{fecha}</cbc:IssueDate>
  <cbc:IssueTime>{hora}</cbc:IssueTime>
  <cbc:InvoiceTypeCode>01</cbc:InvoiceTypeCode>
  <cbc:Note/>
  <cbc:DocumentCurrencyCode>COP</cbc:DocumentCurrencyCode>
  <cbc:LineCountNumeric>{num_lineas}</cbc:LineCountNumeric>
  <cac:SoftwareProvider>
    <cbc:ProviderID schemeAgencyID="195" schemeAgencyName="CO, DIAN (Dirección de Impuestos y Aduanas Nacionales)">{software_id}</cbc:ProviderID>
  </cac:SoftwareProvider>
  <cac:AccountingSupplierParty>
    <cbc:AdditionalAccountID>{tipo_persona}</cbc:AdditionalAccountID>
    <cac:Party>
      <cac:PartyIdentification>
        <cbc:ID schemeID="{tipo_doc_empresa}" schemeName="31">{nit}</cbc:ID>
      </cac:PartyIdentification>
      <cac:PartyName>
        <cbc:Name>{razon_social}</cbc:Name>
      </cac:PartyName>
      <cac:PhysicalLocation>
        <cac:Address>
          <cbc:CityCode>{municipio}</cbc:CityCode>
          <cbc:Department>{departamento}</cbc:Department>
          <cac:AddressLine>
            <cbc:Line>{direccion_empresa}</cbc:Line>
          </cac:AddressLine>
        </cac:Address>
      </cac:PhysicalLocation>
      <cac:PartyTaxScheme>
        <cbc:RegistrationName>{razon_social}</cbc:RegistrationName>
        <cbc:CompanyID schemeAgencyID="195" schemeAgencyName="CO, DIAN" schemeID="{dv_empresa}">{nit}</cbc:CompanyID>
        <cbc:TaxLevelCode listName="{regimen}">{regimen}</cbc:TaxLevelCode>
        <cac:TaxScheme>
          <cbc:ID>01</cbc:ID>
          <cbc:Name>IVA</cbc:Name>
        </cac:TaxScheme>
      </cac:PartyTaxScheme>
      <cac:Contact>
        <cbc:ElectronicMail>{email_empresa}</cbc:ElectronicMail>
      </cac:Contact>
    </cac:Party>
  </cac:AccountingSupplierParty>
  <cac:AccountingCustomerParty>
    <cbc:AdditionalAccountID>1</cbc:AdditionalAccountID>
    <cac:Party>
      <cac:PartyIdentification>
        <cbc:ID schemeID="{tipo_doc_cliente}">{num_doc_cliente}</cbc:ID>
      </cac:PartyIdentification>
      <cac:PartyName>
        <cbc:Name>{nombre_cliente}</cbc:Name>
      </cac:PartyName>
      <cac:Contact>
        <cbc:ElectronicMail>{email_cliente}</cbc:ElectronicMail>
      </cac:Contact>
    </cac:Party>
  </cac:AccountingCustomerParty>
  <cac:TaxTotal>
    <cbc:TaxAmount currencyID="COP">{total_iva:.2}</cbc:TaxAmount>
    <cac:TaxSubtotal>
      <cbc:TaxableAmount currencyID="COP">{subtotal:.2}</cbc:TaxableAmount>
      <cbc:TaxAmount currencyID="COP">{total_iva:.2}</cbc:TaxAmount>
      <cac:TaxCategory>
        <cbc:Percent>19.00</cbc:Percent>
        <cac:TaxScheme>
          <cbc:ID>01</cbc:ID>
          <cbc:Name>IVA</cbc:Name>
        </cac:TaxScheme>
      </cac:TaxCategory>
    </cac:TaxSubtotal>
  </cac:TaxTotal>
  <cac:LegalMonetaryTotal>
    <cbc:LineExtensionAmount currencyID="COP">{subtotal:.2}</cbc:LineExtensionAmount>
    <cbc:TaxExclusiveAmount currencyID="COP">{subtotal:.2}</cbc:TaxExclusiveAmount>
    <cbc:TaxInclusiveAmount currencyID="COP">{total:.2}</cbc:TaxInclusiveAmount>
    <cbc:AllowanceTotalAmount currencyID="COP">{descuento:.2}</cbc:AllowanceTotalAmount>
    <cbc:PayableAmount currencyID="COP">{total:.2}</cbc:PayableAmount>
  </cac:LegalMonetaryTotal>
{lineas}
</Invoice>"#,
        tipo_amb = tipo_amb,
        numero = factura.numero,
        cufe = cufe,
        fecha = fecha,
        hora = hora,
        num_lineas = items.len(),
        software_id = software_id,
        tipo_persona = empresa.tipo_persona,
        tipo_doc_empresa = empresa.tipo_documento,
        nit = empresa.nit,
        razon_social = xml_escape(&empresa.razon_social),
        municipio = empresa.municipio_codigo,
        departamento = xml_escape(&empresa.departamento),
        direccion_empresa = xml_escape(&empresa.direccion),
        dv_empresa = empresa.digito_verificacion,
        regimen = empresa.regimen_fiscal,
        email_empresa = xml_escape(&empresa.email),
        tipo_doc_cliente = cliente.tipo_documento,
        num_doc_cliente = cliente.numero_doc,
        nombre_cliente = xml_escape(&cliente.nombre),
        email_cliente = cliente.email.as_deref().unwrap_or(""),
        total_iva = factura.total_iva,
        subtotal = factura.subtotal,
        total = factura.total,
        descuento = factura.total_descuento,
        lineas = lineas,
    )
}

fn xml_escape(s: &str) -> String {
    s.replace('&', "&amp;")
        .replace('<', "&lt;")
        .replace('>', "&gt;")
        .replace('"', "&quot;")
        .replace('\'', "&apos;")
}
