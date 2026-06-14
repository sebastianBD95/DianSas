use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use uuid::Uuid;

#[derive(Debug, Clone, Serialize, Deserialize, sqlx::FromRow)]
pub struct Cliente {
    pub id: Uuid,
    pub empresa_id: Uuid,
    pub tipo_documento: String,
    pub numero_doc: String,
    pub nombre: String,
    pub email: Option<String>,
    pub telefono: Option<String>,
    pub direccion: Option<String>,
    pub municipio_codigo: Option<String>,
    pub created_at: DateTime<Utc>,
}

#[derive(Debug, Deserialize)]
pub struct CreateCliente {
    pub empresa_id: Uuid,
    pub tipo_documento: String,
    pub numero_doc: String,
    pub nombre: String,
    pub email: Option<String>,
    pub telefono: Option<String>,
    pub direccion: Option<String>,
    pub municipio_codigo: Option<String>,
}

#[derive(Debug, Deserialize)]
pub struct UpdateCliente {
    pub nombre: Option<String>,
    pub email: Option<String>,
    pub telefono: Option<String>,
    pub direccion: Option<String>,
    pub municipio_codigo: Option<String>,
}
