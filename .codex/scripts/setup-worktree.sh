#!/bin/sh
set -eu

if [ ! -d node_modules ]; then
  npm install
fi

mkdir -p data

npm run build
