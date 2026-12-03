
# QANUN AI — ORTAQ 2026

## Project Overview

QANUN AI is an AI-powered web platform designed
to improve legal literacy in Kazakhstan.

## Project Objectives

- Improve legal literacy.
- Explain legislation in simple language.
- Provide references to official legal sources.
- Help users understand their rights and responsibilities.

## Team

| Member | Role |
|---|---|
| Zhanerke | Team Leader & Security Engineer |
| Amanzhol | Legal Researcher |
| Eskendir | AI & Backend Developer |
| Rasul | Web Developer |
| Ayaru | Frontend & UI/UX Developer |

## Proposed Technology Stack

- Frontend: React, HTML, CSS, JavaScript
- Backend: Python, FastAPI
- Database: PostgreSQL
- AI: Gemini / OpenAI API
- Infrastructure: Docker
- Version Control: GitHub

## Project Structure

- frontend/ — Web interface
- backend/ — API and AI integration
- database/ — Legal database
- docs/ — Documentation and architecture
- tests/ — System testing

## Security

- API key protection
- Input validation
- Rate limiting
- Data privacy
- Legal source verification

## Official Legal Source

https://adilet.zan.kz

## Disclaimer

AI-generated information is educational and
does not replace professional legal advice.

## Project Status

Under development — ORTAQ 2026.

The assistant reads PostgreSQL and answers only from verified articles already in the database.
Gemini is the primary model. OpenAI is called only when Gemini does not answer.
Both keys stay in the backend `.env`.
Verified article text is not loaded yet. Amanzhol will add those rows later.
Until then a question returns the loaded directions and the official source link,
and it does not invent an article number.

## Run it on your computer

```bash
cp .env.example .env
# Put your own POSTGRES_PASSWORD in .env.
# Optional: GEMINI_API_KEY or OPENAI_API_KEY. Without a key the assistant
# still answers from the database rows.

docker compose up --build
```

PostgreSQL is published on `127.0.0.1:5433`. The API container talks to host `db` on port `5432`.

Without Docker, run Postgres locally on `127.0.0.1:5433`, load `database/schema.sql` and `database/seed.sql`, then:

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
pytest
uvicorn app.main:app --host 127.0.0.1 --port 8094
```

```bash
cd frontend
npm install
npm run dev
```

The interface is at http://127.0.0.1:4183 and the API is at http://127.0.0.1:8094/api/health.
