# Development guide

## Prerequisites

- Node.js 20+ (use a currently supported LTS release)
- Python 3.11+
- Supabase project or local Supabase CLI environment
- PostgreSQL-compatible database
- Redis for background jobs (when enabling workers)

## Frontend

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

## Backend API

```bash
cd backend
python -m venv .venv
# Windows: .venv\\Scripts\\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

## Supabase

Apply migrations in timestamp order using the Supabase CLI or SQL Editor. Review RLS behavior with at least two separate organizations before using real data.

## Integration modes

Connector adapters must support a disabled/unconfigured state and deterministic mock fixtures. Do not make development depend on live social-media credentials. Enable live collection only after API scopes, app review, rate limits and data-use terms have been verified.

## Tests

Run frontend type checks and build:

```bash
cd frontend
npm run typecheck
npm run build
```

Run backend tests:

```bash
cd backend
pytest
```
