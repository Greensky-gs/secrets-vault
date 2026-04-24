CREATE TABLE IF NOT EXISTS users (
	name TEXT(255),
	password CHAR(64),
	id BIGINT(128) PRIMARY KEY AUTO_INCREMENT,
	UNIQUE(name)
);

CREATE TABLE IF NOT EXISTS vault (
	entry_name TEXT(255),
	entry_password TEXT(255),
	uuid BIGINT(128) REFERENCES users(id),
	id BIGINT(128) PRIMARY KEY AUTO_INCREMENT
);

CREATE UNIQUE INDEX uq_vault ON vault(entry_name, uuid);
