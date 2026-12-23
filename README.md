# Social Research Hub (SRH)

Multi-platform research intelligence platform for sentiment analysis across Threads, Instagram, and X.

## Product scope

- Multi-organization research workspace
- Research projects, questions, and keyword sets
- Platform connector abstraction for Threads, Instagram, and X
- Collection scheduling and auditable ingestion
- Canonical social-post dataset with project membership
- Dataset annotation and versioned sentiment experiments
- Python NLP service for batch inference and evaluation
- Responsive React + TypeScript PWA

## Architecture

- `frontend/`: React, TypeScript, Vite, Tailwind CSS, PWA
- `supabase/`: PostgreSQL migrations, RLS policies, Edge Functions
- `backend/`: FastAPI service, connector adapters, scheduler and workers
- `docs/`: architecture, API integration, security and methodology

External platform API access is subject to each provider's current permissions, quotas, review process, pricing, and data-retention rules. The app must not scrape login-protected content or bypass platform controls.

## Getting started

See [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md).

## Environment variables

Copy `.env.example` to `.env.local` and provide your own credentials. Never commit real API tokens, Supabase service-role keys, or OAuth client secrets.
