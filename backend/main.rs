extern crate dotenv;

mod api;
mod database;

use dotenv::dotenv;
use std::env;

use crate::database::core::{Database};
use crate::api::server::{start_server};

#[tokio::main(flavor = "current_thread")]
async fn main() -> anyhow::Result<()> {
    dotenv().ok();
    
    let mut database = Database::new(&env::var("DATABASE_URL")
        .expect("No database url provided"))
        .await
        .expect("Database cannot be created");
    database
        .prepare()
        .await?;

    start_server(database).await; 

    Ok(())
}


