use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use serde_json::Value;
use rust_decimal::Decimal;
use uuid::Uuid;

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::FromRow)]
pub struct Factura {
    pub id: Uuid,
    pub empresa_id: Uuid,
    pub cliente_id: Uuid,
    pub prefijo: String,
    pub consecutivo: i32,
    pub numero: String,
    pub fecha_emision: DateTime<Utc>,
    pub fecha_vencimiento: Option<DateTime<Utc>>,
    pub subtotal: Decimal,
    pub total_iva: Decimal,
    pub total_inc: Decimal,
    pub total_descuento: Decimal,
    pub total: Decimal,
    pub cufe: Option<String>,
    pub xml_firmado: Option<String>,
    pub pdf_path: Option<String>,
    pub estado: String,
    pub dian_response: Option<Value>,
    pub dian_error: Option<String>,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::FromRow)]
pub struct FacturaItem {
    pub id: Uuid,
    pub factura_id: Uuid,
    pub producto_id: Option<Uuid>,
    pub descripcion: String,
    pub cantidad: Decimal,
    pub precio_unitario: Decimal,
    pub porcentaje_iva: Decimal,
    pub valor_iva: Decimal,
    pub descuento: Decimal,
    pub total_linea: Decimal,
    pub orden: i32,
}

#[derive(Debug, Deserialize)]
pub struct CreateFactura {
    pub empresa_id: Uuid,
    pub cliente_id: Uuid,
    pub fecha_vencimiento: Option<DateTime<Utc>>,
    pub items: Vec<CreateFacturaItem>,
}

#[derive(Debug, Clone, Deserialize)]
pub struct CreateFacturaItem {
    pub producto_id: Option<Uuid>,
    pub descripcion: String,
    pub cantidad: Decimal,
    pub precio_unitario: Decimal,
    pub porcentaje_iva: Option<Decimal>,
    pub descuento: Option<Decimal>,
}

#[derive(Debug, Deserialize)]
pub struct UpdateFactura {
    pub cliente_id: Option<Uuid>,
    pub fecha_vencimiento: Option<DateTime<Utc>>,
    pub items: Option<Vec<CreateFacturaItem>>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct FacturaConItems {
    #[serde(flatten)]
    pub factura: Factura,
    pub items: Vec<FacturaItem>,
}
