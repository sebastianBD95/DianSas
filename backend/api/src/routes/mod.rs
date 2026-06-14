pub mod auth;
pub mod clientes;
pub mod empresas;
pub mod facturas;
pub mod productos;

use axum::{middleware, routing::get, Router};

use crate::{app_state::AppState, routes::auth::auth_middleware};

pub fn build_router(state: AppState) -> Router {
    let protected = Router::new()
        .nest("/empresas", empresas::router())
        .nest("/clientes", clientes::router())
        .nest("/productos", productos::router())
        .nest("/facturas", facturas::router())
        .route_layer(middleware::from_fn_with_state(state.clone(), auth_middleware));

    Router::new()
        .route("/health", get(health))
        .nest("/auth", auth::router())
        .merge(protected)
        .with_state(state)
}

async fn health() -> &'static str {
    "ok"
}
