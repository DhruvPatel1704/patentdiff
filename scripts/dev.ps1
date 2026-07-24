# One-command dev runner: brings up postgres + backend in Docker, then
# starts the Next.js frontend in the foreground (Ctrl+C stops the frontend;
# `docker compose down` stops postgres/backend when you're done).
$ErrorActionPreference = "Stop"
Set-Location (Join-Path $PSScriptRoot "..")

docker compose up -d --build

Set-Location frontend
if (-not (Test-Path node_modules)) {
    npm install
}
npm run dev
