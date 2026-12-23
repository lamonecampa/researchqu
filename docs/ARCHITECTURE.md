# Architecture

## Components

1. React PWA: responsive research workspace and dashboard.
2. Supabase: Auth, PostgreSQL, Storage and Row Level Security.
3. FastAPI: trusted application API and ingestion orchestration.
4. Connector adapters: provider-specific API clients and mappers.
5. Background workers: collection, preprocessing, export and inference.
6. NLP engine: versioned sentiment models and evaluation.

## Data flow

Researcher -> project/query -> collection job -> provider connector -> normalized post -> canonical post registry -> project membership -> preprocessing -> sentiment run -> dashboard/export.

## Key principles

- Platform adapters are isolated; provider-specific payloads never leak into UI types.
- Store provenance, retrieval time, method, provider IDs and policy/retention metadata.
- Keep raw provider payloads only when provider terms permit it; otherwise store the minimum necessary normalized fields.
- Sentiment output is immutable per analysis run and model version.
- Never treat platform samples as representative public-opinion polling.
- Do not expose service-role credentials or provider secrets to the frontend.
- RLS is mandatory for every organization-owned table.

## Scaling

Begin with well-indexed PostgreSQL tables and cursor pagination. Benchmark actual query patterns before partitioning. For high-volume ingestion and NLP, use asynchronous workers and bounded batches. Keep binary exports in object storage rather than large database rows.
