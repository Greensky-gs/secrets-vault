use serde::{Serialize, Deserialize};

#[derive(Serialize, Deserialize)]
pub struct ConnectSchema {
    pub username: String,
    pub password: String
}

#[derive(Serialize, Deserialize)]
pub struct CreateSchema {
    pub username: String,
    pub password: String
}

#[derive(Serialize, Deserialize)]
pub struct CreateVaultSchema {
    pub name: String,
    pub password: String
}

#[derive(Serialize, Deserialize)]
pub struct DeleteVault {
    pub vault_id: u128
}

#[derive(Serialize, Deserialize)]
pub struct EditSchema {
    pub vault_id: u128,
    pub name: Option<String>,
    pub password: Option<String>
}
