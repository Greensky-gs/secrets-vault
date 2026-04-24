use std::net::SocketAddr;
use std::sync::Arc;
use tokio::sync::Mutex;

use axum::extract::ConnectInfo;
use axum::http::StatusCode;
use axum::{Json, extract::State, response::IntoResponse};
use serde_json::json;

use crate::api::server::{AppState};
use crate::api::schemas;

pub async fn root() -> impl IntoResponse {
    Json(json!({
        "status": "success",
        "code": 200
    }))
}

#[axum::debug_handler]
pub async fn connect(
    State(data): State<Arc<Mutex<AppState>>>,
    ConnectInfo(addr): ConnectInfo<SocketAddr>,
    Json(body): Json<schemas::ConnectSchema>
) -> Result<impl IntoResponse, (StatusCode, Json<serde_json::Value>)> {
    let res = data
        .lock()
        .await
        .db.check_connection(body.username.clone(), body.password)
        .await;

    if res {
        data
            .lock()
            .await
            .db.allow(addr.ip(), body.username)
            .await;
        return Ok(Json(json!({
            "status": "success",
            "code": 200
        })));
    } else {
        return Ok(Json(json!({
            "status": "fail",
            "code": 201
        })));
    }
}

pub async fn vault(
    State(data): State<Arc<Mutex<AppState>>>,
    ConnectInfo(addr): ConnectInfo<SocketAddr>
) -> Result<impl IntoResponse, (StatusCode, Json<serde_json::Value>)> {
    let allowed = data
        .lock()
        .await
        .db.allowed(addr.ip());
    if !allowed {
        return Err((StatusCode::UNAUTHORIZED, Json(serde_json::json!({
            "status": "error",
            "message": "You cannot access this vault"
        }))));
    }

    let id = data
        .lock()
        .await
        .db.get_allowed_uid(addr.ip())
        .unwrap();

    let datas = data
        .lock()
        .await
        .db
        .get_vault(id)
        .await;

    if datas.is_none() {
        return Err((StatusCode::INTERNAL_SERVER_ERROR,
            Json(serde_json::json!({
                "status": "error",
                "message": "Internal server error"
            }))
        ));
    }
    let datas = datas.unwrap();

    return Ok(Json(json!({
        "status": "success",
        "code": 200,
        "data": json!(datas)
    })));
}

pub async fn create_account(
    State(data): State<Arc<Mutex<AppState>>>,
    Json(body): Json<schemas::CreateSchema>
) -> Result<impl IntoResponse, (StatusCode, Json<serde_json::Value>)> {
    let result = data
        .lock()
        .await
        .db
        .create_account(body.username, body.password)
        .await;

    if result.is_none() {
        return Err((StatusCode::INTERNAL_SERVER_ERROR, Json(
            serde_json::json!({
                "status": "error",
                "message": "Internal server error"
            })
        )));
    }
    let result = result.unwrap();
    if !result {
        return Ok(Json(json!({
            "status": "fail",
            "code": 201,
            "message": "Username already taken"
        })));
    }
    
    return Ok(Json(json!({
        "status": "success",
        "code": 200
    })));
}
