use std::{collections::HashMap, net::IpAddr};

use chrono::Local;
use sha2::{Digest, Sha256};
use sqlx::{Execute, MySql, MySqlPool, QueryBuilder};
use crate::database::structures::*;

pub struct Database {
    pub allowed_ips: HashMap<IpAddr, AllowedIp>,
    
    connections: u8,
    pool: MySqlPool
}

pub fn get_hashed(input: String) -> String {
    let mut hasher = Sha256::new();
    hasher.update(input);
    let hash_result = hasher.finalize();

    hex::encode(hash_result)
}

impl Database {
    pub async fn new(url: &str) -> Option<Database> {
        let conn = MySqlPool::connect(url).await;
        if let Err(err) = conn {
            println!("Error: {:#}", err);
            return None;
        }
        let conn = conn.unwrap();

        let database = Database {
            allowed_ips: HashMap::new(),
            pool: conn,
            connections: 0
        };

        return Some(database);
    }

    pub async fn prepare(&mut self) -> anyhow::Result<bool> {
        sqlx::query!(r#"CREATE TABLE IF NOT EXISTS users (
            name TEXT(255),
            password CHAR(64),
            id BIGINT(128) PRIMARY KEY AUTO_INCREMENT,
            UNIQUE(name)
        )"#)
            .execute(&self.pool)
            .await?;
        sqlx::query!(r#"CREATE TABLE IF NOT EXISTS vault (
            entry_name TEXT(255),
            entry_password TEXT(255),
            uuid BIGINT(128) REFERENCES users(id),
            id BIGINT(128) PRIMARY KEY AUTO_INCREMENT,
            UNIQUE(entry_name)
        )"#)
            .execute(&self.pool)
            .await?;

        let _ = sqlx::query!(r#"CREATE UNIQUE INDEX uq_vault ON vault(entry_name, uuid);"#)
            .execute(&self.pool)
            .await;

        Ok(true)
    }

    pub async fn check_connection(&self, input_name: String, input_password: String) -> (bool, u128) {
        let res = sqlx::query!(r#"SELECT password, id FROM users WHERE name=?"#, input_name)
            .fetch_all(&self.pool)
            .await;
        if let Err(error) = res {
            println!("Error: {:#}", error);
            return (false, 0);
        }
        let res = res.unwrap();

        if res.len() != 1 {
            return (false, 0);
        }

        let user = User::new(
            input_name,
            res[0]
                .password
                .clone()
                .unwrap(),
            res[0]
                .id
                .try_into()
                .unwrap()
            );

        let hashed_input = get_hashed(input_password);

        return (hashed_input == user.password, user.id);
    }
    
    pub async fn get_vault(&mut self, uid: u128) -> Option<Vec<VaultValue>> {
        self.check_clear();

        let res = sqlx::query!(r#"SELECT entry_name, entry_password, id FROM vault WHERE uuid=?"#, uid.to_string())
            .fetch_all(&self.pool)
            .await;

        if let Err(error) = res {
            println!("Error: {:#}", error);
            return None;
        }
        let res = res.unwrap();

        let mut vect: Vec<VaultValue> = Vec::new();
        for val in res {
            let value = VaultValue::new(
                val.entry_name.unwrap(),
                val.entry_password.unwrap(),
                uid,
                val.id.try_into().expect("Conversion")
            );
            vect.push(value);
        }
        
        return Some(vect);
    }

    async fn get_uid_by_name(&self, username: String) -> Option<u128> {
        let res = sqlx::query!(r#"SELECT id FROM users WHERE name = ? LIMIT 1"#, username)
            .fetch_all(&self.pool)
            .await;

        if let Err(error) = res {
            println!("Error : {:#}", error);
            return None;
        }
        let res = res.unwrap();
        if res.len() == 0 {
            return None;
        }

        return Some(res[0].id.try_into().expect("Conversion"));
    }
    pub async fn allow(&mut self, ip: IpAddr, username: String) -> bool {
        let id = self
            .get_uid_by_name(username)
            .await;
        if id.is_none() {
            return false;
        }
        let allowed = AllowedIp::new(ip, id.unwrap());

        self.allowed_ips.insert(ip, allowed);
        self.check_clear();
        return true;
    }
    pub fn get_allowed_uid(&self, ip: IpAddr) -> Option<u128> {
        let val = self.allowed_ips.get(&ip);
        if val.is_none() {
            return None;
        }

        return Some(val.unwrap().uuid);
    }
    pub fn allowed(&mut self, ip: IpAddr) -> bool {
        let value = self.allowed_ips.get(&ip);
        if value.is_none() {
            return false;
        }
        let value = value.unwrap();

        if value.expires_at.time() <= Local::now().time() {
            self.allowed_ips.remove(&ip);
            return false;
        }
        return true;
    }

    fn clear_ips(&mut self) {
        let now = Local::now();
        let mut to_remove: Vec::<IpAddr> = Vec::new();

        for key in self.allowed_ips.keys() {
            if self
                .allowed_ips
                .get(key)
                .unwrap()
                .expires_at
                .time() <= now.time() {
                    to_remove.push(key.clone());
            }
        }

        for key in to_remove {
            self.allowed_ips.remove(&key);
        }
    }
    fn check_clear(&mut self) {
        self.connections += 1;
        if self.connections == 10 {
            self.connections = 0;
            self.clear_ips();
        }
    }

    pub async fn create_account(&self, username: String, password: String) -> Option<bool> {
        let hashed = get_hashed(password);
        let res = sqlx::query!("INSERT INTO users (name, password) VALUES (?, ?)", username, hashed)
            .execute(&self.pool)
            .await;

        if let Err(error) = res {
            if let sqlx::Error::Database(db_err) = error {
                if db_err.is_unique_violation() {
                    return Some(false);
                }
            }
            return None;
        }

        return Some(true);
    }

    pub async fn insert_vault_entry(&self, name: String, password: String, uuid: u128) -> Option<bool> {
        let res = sqlx::query!(
            r#"INSERT INTO vault (entry_name, entry_password, uuid) VALUES (?, ?, ?)"#,
            name,
            password,
            uuid.to_string()
        )
            .execute(&self.pool)
            .await;

        if let Err(error) = res {
            if let sqlx::Error::Database(db_err) = error {
                if db_err.is_unique_violation() {
                    return Some(false);
                }
            }
            return None;
        }

        return Some(true);
    }
    
    pub async fn delete_vault(&self, vault_id: u128) -> bool {
        let res = sqlx::query!("DELETE FROM vault WHERE id=?", vault_id.to_string())
            .execute(&self.pool)
            .await;

        if let Err(_) = res {
            return false;
        }
        return true;
    }

    pub fn unallow(&mut self, ip: IpAddr) {
        self.allowed_ips.remove(&ip);
    }
    pub fn disconnect(&mut self, uid: u128) {
        let mut to_remove: Vec::<IpAddr> = Vec::new();
        for item in self.allowed_ips.iter() {
            if item.1.uuid == uid {
                to_remove.push(*item.0);
            }
        }

        for key in to_remove {
            self.allowed_ips.remove(&key);
        }
    }
    
    pub async fn get_vault_owner_id(&self, vault_id: u128) -> Option<u128> {
        let res = sqlx::query!("SELECT uuid FROM vault WHERE id=?", vault_id.to_string())
            .fetch_one(&self.pool)
            .await;
        if let Err(error) = res {
            println!("{:#}", error);
            return None;
        }

        return Some(res
            .unwrap()
            .uuid
            .expect("User id cannot be null")
            .try_into()
            .expect("Conversion")
        );
    }
    pub async fn update_vault(&self, vault_id: u128, name: Option<String>, password: Option<String>) -> bool {
        if name.is_none() && password.is_none() {
            return false;
        }
        let mut query_builder: QueryBuilder<MySql> = QueryBuilder::new("UPDATE vault SET ");

        if let Some(ref value) = name {
            query_builder.push("entry_name = ");
            query_builder.push_bind(value);
        }
        if let Some(ref value) = password {
            if name.is_some() {
                query_builder.push(", ");
            }
            query_builder.push("entry_password = ");
            query_builder.push_bind(value);
        }
        query_builder.push(" WHERE id = ");
        query_builder.push_bind(vault_id.to_string());

        let query = query_builder.build();

        dbg!(query.sql());
        let res = query
            .execute(&self.pool)
            .await;
        if let Err(error) = res {
            println!("{:#}", error);
            return false;
        }
        let affect = res
            .unwrap()
            .rows_affected();
        return affect > 0;
    }
}
