#!/bin/sh
# Builds the playground's WebAssembly engine into site/. Needs: rustup target add wasm32-unknown-unknown
set -eu
cd "$(dirname "$0")/.."
cargo build --release --target wasm32-unknown-unknown --manifest-path site/engine/Cargo.toml
cp site/engine/target/wasm32-unknown-unknown/release/nice_engine.wasm site/nice_engine.wasm
