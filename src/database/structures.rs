use std::net::IpAddr;

use chrono::{DateTime, Duration, Local};

pub struct User {
    pub name: String,
    pub password: String,
    pub id: u128
}

#[derive(serde::Serialize)]
pub struct VaultValue {
    pub entry_name: String,
    pub entry_password: String,
    pub user_id: u128,
    pub id: u128
}
pub struct AllowedIp {
    pub ip: IpAddr,
    pub expires_at: DateTime<Local>,
    pub uuid: u128
}

impl User {
    pub fn new(name: String, password: String, id: u128) -> User {
        return User { name, password, id };
    }
}
impl VaultValue {
    pub fn new(name: String, password: String, uid: u128, id: u128) -> VaultValue {
        return VaultValue {
            entry_name: name,
            entry_password: password,
            user_id: uid,
            id
        };
    }
}
impl AllowedIp {
    pub fn new(ip: IpAddr, uid: u128) -> AllowedIp {
        return AllowedIp {
            ip,
            expires_at: Local::now() + Duration::minutes(20),
            uuid: uid
        }
    }
} 
