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

# Drizzle declarations are the only schema authority. This is an EMPTY-DB bootstrap:
# never decide that the database is initialized solely from the users table.
echo "Creating the current Drizzle schema..."
DATABASE_URL="$DATABASE_URL" npm run db:push --workspace=@iron-bro/db

echo "Installing the PostgreSQL signal index allocator and immutable identity triggers..."
docker exec -i "$CONTAINER_NAME" psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -v ON_ERROR_STOP=1 \
  < "$ROOT_DIR/shared/db/scripts/installSignalIndexAllocation.sql"

echo "Verifying required index allocation triggers..."
for TRIGGER_NAME in signals_allocate_index_before_insert signals_immutable_address_before_update; do
  if ! docker exec -i "$CONTAINER_NAME" psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -tAc \
    "SELECT 1 FROM pg_trigger WHERE tgname = '$TRIGGER_NAME' AND NOT tgisinternal;" | grep -q 1; then
    echo "Required trigger missing: $TRIGGER_NAME" >&2
    exit 1
  fi
done

echo "Local PostgreSQL is ready."
echo "DATABASE_URL=$DATABASE_URL"
