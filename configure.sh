#!/bin/bash

echo -e "Building frontend..."
cd frontend && yarn install && yarn build && cd ..

echo -e "Building backend..."
cargo build --release

echo -e "Clearing build files..."
cd frontend && rm -rf node_modules && cd ..

echo -e "\x1b[32mBuilding done\x1b[0m\nRun using \x1b[90m./target/release/backend\x1b[0m"
