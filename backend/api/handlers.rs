use std::net::SocketAddr;
use std::sync::Arc;
use chrono::{Duration, Local};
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

    if res.0 {
        data
            .lock()
            .await
            .db.allow(addr.ip(), body.username)
            .await;
        return Ok(Json(json!({
            "status": "success",
            "code": 200,
            "user_id": res.1,
            "expires_at": Local::now() + Duration::minutes(20)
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

pub async fn add_entry(
    State(data): State<Arc<Mutex<AppState>>>,
    ConnectInfo(addr): ConnectInfo<SocketAddr>,
    Json(body): Json<schemas::CreateVaultSchema>
) -> Result<impl IntoResponse, (StatusCode, Json<serde_json::Value>)> {
    let allowed = data
        .lock()
        .await
        .db.allowed(addr.ip());
    if !allowed {
        return Err((StatusCode::UNAUTHORIZED, Json(
            serde_json::json!({
                "status": "fail",
                "code": 401,
                "message": "Unauthaurized"
            })
        )));
    }
    let id = data
        .lock()
        .await
        .db.get_allowed_uid(addr.ip())
        .unwrap();

    let insert_res = data
        .lock()
        .await
        .db.insert_vault_entry(body.name, body.password, id)
        .await;

    if insert_res.is_none() {
        return Err((StatusCode::INTERNAL_SERVER_ERROR, Json(serde_json::json!({
            "status": "fail",
            "code": 500,
            "message": "Internal server error"
        }))));
    }
    let insert_res = insert_res.unwrap();
    if !insert_res {
        return Ok(Json(json!({
            "status": "fail",
            "code": 201,
            "message": "Name already used"
        })));
    }
    
    return Ok(Json(json!({
        "status": "success",
        "code": 200
    })));
}

pub async fn delete_vault(
    State(data): State<Arc<Mutex<AppState>>>,
    ConnectInfo(addr): ConnectInfo<SocketAddr>,
    Json(body): Json<schemas::DeleteVault>
) -> Result<impl IntoResponse, (StatusCode, Json<serde_json::Value>)> {
    let allowed = data
        .lock()
        .await
        .db.allowed(addr.ip());

    if !allowed {
        return Err((StatusCode::UNAUTHORIZED, Json(serde_json::json!({
            "status": "fail",
            "message": "Unauthorized",
        }))));
    }

    let id = data
        .lock()
        .await
        .db.get_allowed_uid(addr.ip());
    if id.is_none() {
        return Err((StatusCode::INTERNAL_SERVER_ERROR, Json(serde_json::json!({
            "status": "fail",
            "message": "Internal server error"
        }))));
    }
    let id = id.unwrap();
    let owner_id = data
        .lock()
        .await
        .db.get_vault_owner_id(body.vault_id)
        .await;

    if owner_id.is_none() {
        return Err((StatusCode::INTERNAL_SERVER_ERROR, Json(serde_json::json!({
            "status": "fail",
            "message": "Internal server error"
        }))));
    }

    if owner_id.unwrap() != id {
        return Err((StatusCode::FORBIDDEN, Json(serde_json::json!({
            "status": "fail",
            "message": "forbidden"
        })))); 
    }

    let deleted = data
        .lock()
        .await
        .db.delete_vault(body.vault_id)
        .await;
    if !deleted {
        return Err((StatusCode::INTERNAL_SERVER_ERROR, Json(serde_json::json!({
            "status": "fail",
            "message": "Internal server error"
        }))));
    }

    return Ok(Json(json!({
        "status": "success",
        "message": "done"
    })))
}

pub async fn disconnect(
    State(data): State<Arc<Mutex<AppState>>>,
    ConnectInfo(addr): ConnectInfo<SocketAddr>,
) -> Result<impl IntoResponse, (StatusCode, Json<serde_json::Value>)> {
    let user_id = data
        .lock()
        .await
        .db
        .get_allowed_uid(addr.ip());
    if let Some(id) = user_id {
        data
            .lock()
            .await
            .db
            .disconnect(id);
    }
    data
        .lock()
        .await
        .db
        .unallow(addr.ip());
    return Ok(Json(json!({
        "status": "success",
        "message": "ok"
    })));
}

pub async fn edit_vault(
    State(data): State<Arc<Mutex<AppState>>>,
    ConnectInfo(addr): ConnectInfo<SocketAddr>,
    Json(body): Json<schemas::EditSchema>
) -> Result<impl IntoResponse, (StatusCode, Json<serde_json::Value>)> {
    let allowed = data
        .lock()
        .await
        .db.allowed(addr.ip());

    if !allowed {
        return Err((StatusCode::UNAUTHORIZED, Json(serde_json::json!({
            "message": "unauthorized",
            "status": "fail"
        }))));
    }
    let id = data
        .lock()
        .await
        .db.get_allowed_uid(addr.ip());

    if id.is_none() {
        return Err((StatusCode::INTERNAL_SERVER_ERROR, Json(serde_json::json!({
            "status": "fail",
            "message": "Internal server error"
        }))));
    }
    let id = id.unwrap();
    let owner_id = data
        .lock()
        .await
        .db.get_vault_owner_id(body.vault_id)
        .await;

    if owner_id.is_none() {
        return Err((StatusCode::INTERNAL_SERVER_ERROR, Json(serde_json::json!({
            "status": "fail",
            "message": "Internal server error"
        }))));
    }

    if owner_id.unwrap() != id {
        return Err((StatusCode::FORBIDDEN, Json(serde_json::json!({
            "status": "fail",
            "message": "forbidden"
        })))); 
    }

    let res = data
        .lock()
        .await
        .db
        .update_vault(
            body.vault_id,
            body.name,
            body.password
        )
        .await;

    return Ok(Json(json!({
        "message": "ok",
        "result": res
    })));
}

