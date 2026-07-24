# PatentDiff

Compares two patent claims element by element. Each claim is split on
semicolons/newlines, every element is embedded with `all-MiniLM-L6-v2`, and
each Claim A element is matched to its nearest Claim B element by cosine
similarity (pgvector's `<=>` operator). The frontend shows both claims side
by side with the matched pairs and scores, highlighted stronger for higher
scores.

## Architecture

| Piece | Runs via | Port |
|---|---|---|
| Postgres + pgvector | Docker (`docker-compose.yml`) | host `5433` → container `5432` |
| FastAPI backend | Docker (`docker-compose.yml`, built from `backend/Dockerfile`) | `8000` |
| Next.js frontend | `npm run dev` (not containerized) | `3000` |

`docker compose up` brings up **postgres + backend only**. The frontend is
started separately with `npm run dev` — that split is intentional (see
`PROJECT_NOTES.md`), so the wrapper scripts below just chain both steps into
one command.

## Prerequisites

- Docker Desktop (running)
- Node.js 18.18+ and npm

No local Python setup is needed — the backend (Python, sentence-transformers,
psycopg) runs entirely inside its container.

## One-command run

```bash
# bash / git-bash
./scripts/dev.sh
```

```powershell
# PowerShell
./scripts/dev.ps1
```

Either script runs `docker compose up -d --build` (postgres + backend) and
then `npm run dev` in `frontend/` (installing `node_modules` on first run).
Leave it running and open **http://localhost:3000**.

Stop the frontend with `Ctrl+C`; stop postgres/backend with
`docker compose down`.

## Manual setup (equivalent, step by step)

1. Start the database and API:
   ```bash
   docker compose up -d --build
   ```
2. In a separate terminal, start the frontend:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
3. Open http://localhost:3000, paste a claim into each textarea, and click
   **Compare**.

## Try it

Three ready-to-paste sample claim pairs (with their actual confirmed scores)
are in [`samples/claims.md`](samples/claims.md) — one moderate-overlap pair,
one near-paraphrase (high overlap), and one unrelated pair (low overlap), so
you can see the highlighting react across the full range.

## Troubleshooting

- **Port 5432 already in use**: if you have a local Postgres install, it can
  silently swallow connections meant for the container. This repo maps the
  container to host port `5433` instead (see `docker-compose.yml`) to avoid
  that; the backend always talks to postgres over the internal Docker
  network regardless of the host port mapping.
- **Backend can't reach the DB**: `docker compose ps` should show `postgres`
  as `healthy` before `backend` starts (it has a `depends_on`
  `condition: service_healthy`).
