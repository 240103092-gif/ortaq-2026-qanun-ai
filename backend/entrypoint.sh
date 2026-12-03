#!/bin/sh
set -eu

# Hosting platforms (Render, Railway) give the port in $PORT.
port="${PORT:-${APP_PORT:-8094}}"

# On a hosted database there is no docker-entrypoint-initdb.d, so create the
# tables and load the starting data here. Docker Compose leaves INIT_DB unset.
if [ "${INIT_DB:-0}" = "1" ]; then
  python -m app.init_db
fi

# Behind a hosting proxy, trust X-Forwarded-For so the rate limit sees each
# visitor's own address. Locally only 127.0.0.1 is trusted.
exec uvicorn app.main:app --host 0.0.0.0 --port "$port" \
  --proxy-headers --forwarded-allow-ips "${FORWARDED_ALLOW_IPS:-127.0.0.1}"
