use std::env;

/// Which emission backend to use at runtime.
#[derive(Debug, Clone, PartialEq)]
pub enum FacturacionBackend {
    /// Factus REST API — recommended while awaiting your own DIAN habilitación.
    Factus,
    /// Direct DIAN integration — UBL + signer sidecar + SOAP.
    DianDirect,
}

/// Factus-specific credentials and base URL.
#[derive(Debug, Clone)]
pub struct FactusConfig {
    pub base_url: String,
    pub client_id: String,
    pub client_secret: String,
    pub username: String,
    pub password: String,
}

#[derive(Clone)]
pub struct Config {
    pub database_url: String,
    pub jwt_secret: String,
    pub jwt_expiry_hours: u64,
    pub signer_url: String,
    pub dian_ambiente: String,
    pub dian_nit_pt: String,
    pub dian_clave_tecnica: String,
    pub dian_software_id: String,
    pub resend_api_key: String,
    pub email_from: String,
    pub storage_path: String,
    pub port: u16,
    pub facturacion_backend: FacturacionBackend,
    pub factus: FactusConfig,
}

impl Config {
    pub fn from_env() -> anyhow::Result<Self> {
        let backend_str = env::var("FACTURACION_BACKEND").unwrap_or_else(|_| "factus".into());
        let facturacion_backend = match backend_str.to_lowercase().as_str() {
            "dian" | "dian_direct" => FacturacionBackend::DianDirect,
            _ => FacturacionBackend::Factus,
        };

        Ok(Self {
            database_url: env::var("DATABASE_URL")?,
            jwt_secret: env::var("JWT_SECRET")?,
            jwt_expiry_hours: env::var("JWT_EXPIRY_HOURS")
                .unwrap_or_else(|_| "24".into())
                .parse()?,
            signer_url: env::var("SIGNER_URL").unwrap_or_else(|_| "http://signer:3001".into()),
            dian_ambiente: env::var("DIAN_AMBIENTE").unwrap_or_else(|_| "habilitacion".into()),
            dian_nit_pt: env::var("DIAN_NIT_PT").unwrap_or_default(),
            dian_clave_tecnica: env::var("DIAN_CLAVE_TECNICA").unwrap_or_default(),
            dian_software_id: env::var("DIAN_SOFTWARE_ID").unwrap_or_default(),
            resend_api_key: env::var("RESEND_API_KEY").unwrap_or_default(),
            email_from: env::var("EMAIL_FROM")
                .unwrap_or_else(|_| "facturas@example.com".into()),
            storage_path: env::var("STORAGE_PATH").unwrap_or_else(|_| "/data/xmls".into()),
            port: env::var("PORT")
                .unwrap_or_else(|_| "8080".into())
                .parse()?,
            facturacion_backend,
            factus: FactusConfig {
                base_url: env::var("FACTUS_BASE_URL")
                    .unwrap_or_else(|_| "https://api.factus.com.co".into()),
                client_id: env::var("FACTUS_CLIENT_ID").unwrap_or_default(),
                client_secret: env::var("FACTUS_CLIENT_SECRET").unwrap_or_default(),
                username: env::var("FACTUS_USERNAME").unwrap_or_default(),
                password: env::var("FACTUS_PASSWORD").unwrap_or_default(),
            },
        })
    }
}
