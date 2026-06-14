mod app_state;
mod config;
mod db;
mod error;
mod models;
mod routes;
mod services;

use app_state::AppState;
use config::FacturacionBackend;
use dotenvy::dotenv;
use services::facturacion::{
    dian_direct::DianDirectStrategy,
    factus::FactusStrategy,
};
use std::sync::Arc;
use tower_http::{cors::CorsLayer, trace::TraceLayer};
use tracing_subscriber::{layer::SubscriberExt, util::SubscriberInitExt, EnvFilter};

#[tokio::main]
async fn main() -> anyhow::Result<()> {
    dotenv().ok();

    tracing_subscriber::registry()
        .with(EnvFilter::try_from_default_env().unwrap_or_else(|_| "info".into()))
        .with(tracing_subscriber::fmt::layer())
        .init();

    let config = config::Config::from_env()?;
    let pool = db::connect(&config.database_url).await?;
    run_migrations(&pool).await?;

    // Build the emission strategy from config
    let facturacion: Arc<dyn services::facturacion::FacturacionStrategy> =
        match config.facturacion_backend {
            FacturacionBackend::Factus => {
                tracing::info!("Backend de facturación: Factus");
                Arc::new(FactusStrategy::new(config.factus.clone()))
            }
            FacturacionBackend::DianDirect => {
                tracing::info!("Backend de facturación: DIAN directo");
                Arc::new(DianDirectStrategy { config: config.clone() })
            }
        };

    let state = AppState { pool, config: config.clone(), facturacion };

    let app = routes::build_router(state)
        .layer(CorsLayer::permissive())
        .layer(TraceLayer::new_for_http());

    let addr = format!("0.0.0.0:{}", config.port);
    tracing::info!("Escuchando en {addr}");
    let listener = tokio::net::TcpListener::bind(&addr).await?;
    axum::serve(listener, app).await?;
    Ok(())
}

async fn run_migrations(pool: &sqlx::PgPool) -> anyhow::Result<()> {
    let migrations = [
        include_str!("db/migrations/001_tenants.sql"),
        include_str!("db/migrations/002_empresas.sql"),
        include_str!("db/migrations/003_clientes.sql"),
        include_str!("db/migrations/004_productos.sql"),
        include_str!("db/migrations/005_facturas.sql"),
    ];

    sqlx::query(
        "CREATE TABLE IF NOT EXISTS _migrations (name TEXT PRIMARY KEY, applied_at TIMESTAMPTZ DEFAULT now())"
    )
    .execute(pool)
    .await?;

    for (i, sql) in migrations.iter().enumerate() {
        let name = format!("{:03}", i + 1);
        let exists: bool = sqlx::query_scalar::<_, bool>(
            "SELECT EXISTS(SELECT 1 FROM _migrations WHERE name = $1)",
        )
        .bind(&name)
        .fetch_one(pool)
        .await?;

        if !exists {
            sqlx::query(sql).execute(pool).await?;
            sqlx::query("INSERT INTO _migrations (name) VALUES ($1)")
                .bind(&name)
                .execute(pool)
                .await?;
            tracing::info!("Migración {name} aplicada");
        }
    }
    Ok(())
}
