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
