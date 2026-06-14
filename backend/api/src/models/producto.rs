use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use rust_decimal::Decimal;
use uuid::Uuid;

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::FromRow)]
pub struct Producto {
    pub id: Uuid,
    pub empresa_id: Uuid,
    pub codigo: String,
    pub descripcion: String,
    pub unidad_medida: String,
    pub precio_unitario: Decimal,
    pub tipo_impuesto: String,
    pub porcentaje_iva: Decimal,
    pub activo: bool,
    pub created_at: DateTime<Utc>,
}

#[derive(Debug, Deserialize)]
pub struct CreateProducto {
    pub empresa_id: Uuid,
    pub codigo: String,
    pub descripcion: String,
    pub unidad_medida: Option<String>,
    pub precio_unitario: Decimal,
    pub tipo_impuesto: Option<String>,
    pub porcentaje_iva: Option<Decimal>,
}

#[derive(Debug, Deserialize)]
pub struct UpdateProducto {
    pub descripcion: Option<String>,
    pub unidad_medida: Option<String>,
    pub precio_unitario: Option<Decimal>,
    pub tipo_impuesto: Option<String>,
    pub porcentaje_iva: Option<Decimal>,
    pub activo: Option<bool>,
}
