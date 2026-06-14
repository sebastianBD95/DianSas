use chrono::{DateTime, NaiveDate, Utc};
use serde::{Deserialize, Serialize};
use uuid::Uuid;

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::FromRow)]
pub struct Empresa {
    pub id: Uuid,
    pub tenant_id: Uuid,
    pub nit: String,
    pub digito_verificacion: String,
    pub razon_social: String,
    pub nombre_comercial: Option<String>,
    pub tipo_persona: String,
    pub regimen_fiscal: String,
    pub tipo_documento: String,
    pub direccion: String,
    pub municipio_codigo: String,
    pub departamento: String,
    pub telefono: Option<String>,
    pub email: String,
    pub prefijo_factura: String,
    pub consecutivo_actual: i32,
    pub resolucion_dian: Option<String>,
    pub resolucion_desde: Option<i32>,
    pub resolucion_hasta: Option<i32>,
    pub resolucion_fecha: Option<NaiveDate>,
    pub cert_path: Option<String>,
    pub cert_password: Option<String>,
    pub habilitada_dian: bool,
    pub created_at: DateTime<Utc>,
}

#[derive(Debug, Deserialize)]
pub struct CreateEmpresa {
    pub nit: String,
    pub digito_verificacion: String,
    pub razon_social: String,
    pub nombre_comercial: Option<String>,
    pub tipo_persona: String,
    pub regimen_fiscal: String,
    pub tipo_documento: Option<String>,
    pub direccion: String,
    pub municipio_codigo: String,
    pub departamento: String,
    pub telefono: Option<String>,
    pub email: String,
    pub prefijo_factura: Option<String>,
    pub resolucion_dian: Option<String>,
    pub resolucion_desde: Option<i32>,
    pub resolucion_hasta: Option<i32>,
    pub resolucion_fecha: Option<NaiveDate>,
}

#[derive(Debug, Deserialize)]
pub struct UpdateEmpresa {
    pub razon_social: Option<String>,
    pub nombre_comercial: Option<String>,
    pub direccion: Option<String>,
    pub telefono: Option<String>,
    pub email: Option<String>,
    pub prefijo_factura: Option<String>,
    pub resolucion_dian: Option<String>,
    pub resolucion_desde: Option<i32>,
    pub resolucion_hasta: Option<i32>,
    pub resolucion_fecha: Option<NaiveDate>,
    pub cert_path: Option<String>,
    pub cert_password: Option<String>,
    pub habilitada_dian: Option<bool>,
}
