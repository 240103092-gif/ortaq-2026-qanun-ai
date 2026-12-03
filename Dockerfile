# One image for hosting (Render, Railway): builds the React site and serves it
# from FastAPI, so the whole project lives at one address.
# Local development still uses docker-compose.yml with backend/Dockerfile.

# 1. Build the frontend
FROM node:22-slim AS frontend
WORKDIR /src/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# 2. Backend that also serves frontend/dist
FROM python:3.12-slim
WORKDIR /srv/backend

COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY backend/app ./app
COPY backend/entrypoint.sh /entrypoint.sh
COPY database/schema.sql database/seed.sql /srv/database/
# app/main.py looks for the site at <repo>/frontend/dist
COPY --from=frontend /src/frontend/dist /srv/frontend/dist

RUN chmod +x /entrypoint.sh && useradd --create-home qanun
USER qanun

ENV INIT_DB=1
EXPOSE 8094
ENTRYPOINT ["/entrypoint.sh"]
