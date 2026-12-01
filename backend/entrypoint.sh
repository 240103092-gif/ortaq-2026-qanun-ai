#!/bin/sh
set -eu
port="${APP_PORT:-8094}"
exec uvicorn app.main:app --host 0.0.0.0 --port "$port"
