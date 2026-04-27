use std::net::SocketAddr;
use std::sync::Arc;

use axum::Router;
use axum::http::{Method, header};
use axum::routing::{get, post};
use tokio::sync::Mutex;
use tower_http::cors::{CorsLayer, Any};
use tower_http::services::{ServeDir, ServeFile};

use crate::database::core::Database;
use crate::api::handlers;

pub struct AppState {
    pub db: Database
}

pub async fn start_server(database: Database) {
    let cors = CorsLayer::new()
        .allow_origin(Any)
        .allow_headers([header::CONTENT_TYPE])
        .allow_methods([ Method::GET, Method::POST ]);

    let app = Router::new()
        .route("/vault/get", get(handlers::vault))
        .route("/vault/add", post(handlers::add_entry))
        .route("/vault/delete", post(handlers::delete_vault))
        .route("/vault/edit", post(handlers::edit_vault))
        .route("/account/connect", post(handlers::connect))
        .route("/account/create", post(handlers::create_account))
        .route("/account/disconnect", get(handlers::disconnect).post(handlers::disconnect))
        .fallback_service(
            ServeDir::new("frontend/build")
                .not_found_service(ServeFile::new("frontend/build/index.html"))
        )
        .with_state(Arc::new(Mutex::new(AppState {
            db: database
        })))
        .layer(cors);
    
    let listener = tokio::net::TcpListener::bind("0.0.0.0:3003").await.unwrap();
    println!("Started server on port 3000");
    axum::serve(listener, app
        .into_make_service_with_connect_info::<SocketAddr>()
    ).await.unwrap();
}
