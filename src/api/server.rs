use std::net::SocketAddr;
use std::sync::Arc;

use axum::Router;
use axum::routing::{get, post};
use tokio::sync::Mutex;

use crate::database::core::Database;
use crate::api::handlers;

pub struct AppState {
    pub db: Database
}

pub async fn start_server(database: Database) {
    let app = Router::new()
        .route("/", get(handlers::root))
        .route("/vault/get", get(handlers::vault))
        .route("/vault/add", post(handlers::add_entry))
        .route("/vault/delete", post(handlers::delete_vault))
        .route("/account/connect", post(handlers::connect))
        .route("/account/create", post(handlers::create_account))
        .route("/account/disconnect", get(handlers::disconnect).post(handlers::disconnect))
        .with_state(Arc::new(Mutex::new(AppState {
            db: database
        })));
    
    let listener = tokio::net::TcpListener::bind("0.0.0.0:3000").await.unwrap();
    println!("Started server on port 3000");
    axum::serve(listener, app
        .into_make_service_with_connect_info::<SocketAddr>()
    ).await.unwrap();
}
