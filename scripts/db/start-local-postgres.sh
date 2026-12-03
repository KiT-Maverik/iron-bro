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

# An existing database is NEVER modified by an ordinary restart. Any partial
# initialization fails closed, including enums/functions without completed tables.
SCHEMA_STATE="$(docker exec -i "$CONTAINER_NAME" psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -tAc "
SELECT CASE WHEN
    EXISTS(SELECT 1 FROM pg_tables WHERE schemaname = 'public')
    OR EXISTS(SELECT 1 FROM pg_type WHERE typnamespace = 'public'::regnamespace AND typtype = 'e')
    OR EXISTS(SELECT 1 FROM pg_proc WHERE pronamespace = 'public'::regnamespace
        AND proname IN ('signals_allocate_index','review_assert_child_owner'))
THEN 'existing' ELSE 'empty' END;")"

if [[ "$SCHEMA_STATE" == "empty" ]]; then
  echo "Initializing an entirely fresh Iron Bro database..."
  # Guard the *actual* Drizzle DATABASE_URL target before any schema write.
  docker exec -i "$CONTAINER_NAME" psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -v ON_ERROR_STOP=1 \
    < "$ROOT_DIR/shared/db/scripts/assertFreshDatabase.sql"
  DATABASE_URL="$DATABASE_URL" npm run db:push --workspace=@iron-bro/db
  docker exec -i "$CONTAINER_NAME" psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -v ON_ERROR_STOP=1 \
    < "$ROOT_DIR/shared/db/scripts/installSignalIndexAllocation.sql"
elif [[ "$SCHEMA_STATE" == "existing" ]]; then
  echo "Found existing database; verifying without schema push or trigger reinstallation..."
else
  echo "Could not determine PostgreSQL schema state" >&2
  exit 1
fi

DATABASE_URL="$DATABASE_URL" npm run db:verify --workspace=@iron-bro/db

echo "Local PostgreSQL is ready."
echo "DATABASE_URL=$DATABASE_URL"
