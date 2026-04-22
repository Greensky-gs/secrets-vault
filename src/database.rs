use sha2::{Digest, Sha256};
use sqlx::MySqlPool;

pub struct User {
    pub name: String,
    pub password: String,
    pub id: u128
}
pub struct VaultValue {
    entry_name: String,
    entry_password: String,
    user_id: u128,
    id: u128
}

pub struct Database {
    pub url: String,

    pool: MySqlPool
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
            url: url.to_string(),
            pool: conn
        };

        return Some(database);
    }

    pub async fn prepare(&self) -> anyhow::Result<bool> {
        sqlx::query!(r#"CREATE TABLE IF NOT EXISTS users (
            name TEXT(255),
            password CHAR(64),
            id BIGINT(128) PRIMARY KEY AUTO_INCREMENT
        )"#)
            .execute(&self.pool)
            .await?;
        sqlx::query!(r#"CREATE TABLE IF NOT EXISTS vault (
            entry_name TEXT(255),
            entry_password TEXT(255),
            uuid BIGINT(128) REFERENCES users(id),
            id BIGINT(128) PRIMARY KEY AUTO_INCREMENT
        )"#)
            .execute(&self.pool)
            .await?;

        Ok(true)
    }

    pub async fn check_connection(&self, input_name: String, input_password: String) -> bool {
        let res = sqlx::query!(r#"SELECT password, id FROM users WHERE name=?"#, input_name)
            .fetch_all(&self.pool)
            .await;
        if let Err(error) = res {
            println!("Error: {:#}", error);
            return false;
        }
        let res = res.unwrap();

        if res.len() != 1 {
            return false;
        }

        let user = User::new(input_name, res[0].password.clone().unwrap(), res[0].id.try_into().unwrap());

        let hashed_input = get_hashed(input_password);

        return hashed_input == user.password;
    }
    
    pub async fn get_vault(&self, uid: u128) -> Option<Vec<VaultValue>> {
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
}
