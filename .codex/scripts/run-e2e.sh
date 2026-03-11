#!/bin/sh
set -eu

export DISABLE_CODEX_WATCHER="${DISABLE_CODEX_WATCHER:-1}"

npm run test:e2e
