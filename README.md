# TaskFlowX

TaskFlowX is a distributed task scheduling and execution demo built with React, FastAPI, Celery, Redis, and PostgreSQL.

## Features

- Public landing, architecture documentation, health status, and read-only recruiter demo
- Cookie-authenticated registration and login
- Durable task records and state transitions
- Supported safe task types, scheduling, retries, cancellation, attempts, and events
- PostgreSQL persistence and Redis/Celery execution
- Docker Compose local environment

## Architecture

```text
React -> FastAPI -> PostgreSQL
                  -> Redis -> Celery worker
```

Redis brokers delivery; PostgreSQL remains the durable source of task history. Delivery is at-least-once, so handlers are bounded and idempotency-safe.

## Local setup

```powershell
Copy-Item .env.example .env
docker compose up --build
```

Open:

- Frontend: http://localhost:5173
- API docs: http://localhost:8000/docs
- Health: http://localhost:5173/health
- Live demo: http://localhost:5173/live-demo

Tables are created automatically on API startup. For a migration workflow, use Alembic from `backend/`.

## Python development

```powershell
cd backend
py -m venv .venv
.\\.venv\\Scripts\\Activate.ps1
pip install -r requirements.txt
$env:DATABASE_URL="sqlite:///./taskflowx.db"
$env:REDIS_URL="redis://localhost:6379/0"
uvicorn app.main:app --reload
```

## Tests

```powershell
cd backend
pytest -q
cd ../frontend
npm run build
```

## Environment

See `.env.example`. Configure `SECRET_KEY`, `DATABASE_URL`, `REDIS_URL`, and `FRONTEND_ORIGIN`. Never commit `.env`.

## Deployment

Use HTTPS, an exact deployed frontend origin, managed PostgreSQL and Redis, and a strong secret. Replace local Docker hostnames in cloud environments. Add the deployed Live Demo URL here after deployment.
