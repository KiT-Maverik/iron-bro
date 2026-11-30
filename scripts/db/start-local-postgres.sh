#!/usr/bin/env zsh
set -euo pipefail

ROOT_DIR="$(cd -- "$(dirname -- "$0")/../.." && pwd)"
ENV_FILE="$ROOT_DIR/.env"
CONTAINER_NAME="art-postgres"

if [[ -f "$ENV_FILE" ]]; then
  set -a
  source "$ENV_FILE"
  set +a
fi

: "${POSTGRES_DB:=art}"
: "${POSTGRES_USER:=art}"
: "${POSTGRES_PASSWORD:=art}"
: "${POSTGRES_PORT:=5432}"
: "${DATABASE_URL:=postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@localhost:${POSTGRES_PORT}/${POSTGRES_DB}}"

cd "$ROOT_DIR"

if ! docker info >/dev/null 2>&1; then
  echo "Docker daemon is not available. Start Docker Desktop (or another Docker daemon) and try again." >&2
  exit 1
fi

echo "Starting local PostgreSQL container..."
docker compose up -d postgres

echo "Waiting for PostgreSQL to become ready..."
until docker exec -i "$CONTAINER_NAME" pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB" >/dev/null 2>&1; do
  sleep 1
done

INIT_SQL="$ROOT_DIR/shared/db/drizzle/migrations/0000_tough_slipstream.sql"
if [[ -f "$INIT_SQL" ]]; then
  if ! docker exec -i "$CONTAINER_NAME" psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -tAc "SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = 'users';" | grep -q 1; then
    echo "Applying current Drizzle schema to the local database..."
    cat "$INIT_SQL" | grep -v '^-->' | docker exec -i "$CONTAINER_NAME" psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -v ON_ERROR_STOP=1
  else
    echo "Database already initialized; skipping schema bootstrap."
  fi
else
  echo "Missing migration bootstrap file: $INIT_SQL" >&2
  exit 1
fi

echo "Local PostgreSQL is ready."
echo "DATABASE_URL=$DATABASE_URL"
