#!/usr/bin/env bash
# One-command dev runner: brings up postgres + backend in Docker, then
# starts the Next.js frontend in the foreground (Ctrl+C stops the frontend;
# `docker compose down` stops postgres/backend when you're done).
set -euo pipefail
cd "$(dirname "$0")/.."

docker compose up -d --build

cd frontend
if [ ! -d node_modules ]; then
  npm install
fi
npm run dev
