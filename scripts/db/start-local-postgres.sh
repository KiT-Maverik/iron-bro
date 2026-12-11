#!/usr/bin/env zsh
set -euo pipefail

ROOT_DIR="$(cd -- "$(dirname -- "$0")/../.." && pwd)"
ENV_FILE="$ROOT_DIR/.env"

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

# Refuse to inspect one Compose database while Drizzle writes to another.
node -e '
  const [connection, database, user, port] = process.argv.slice(1);
  const target = new URL(connection);
  if (!(["localhost", "127.0.0.1"].includes(target.hostname) &&
        (target.port || "5432") === port &&
        decodeURIComponent(target.pathname.slice(1)) === database &&
        decodeURIComponent(target.username) === user)) {
    console.error("DATABASE_URL must target the local Compose PostgreSQL database");
    process.exit(1);
  }
' "$DATABASE_URL" "$POSTGRES_DB" "$POSTGRES_USER" "$POSTGRES_PORT"

cd "$ROOT_DIR"

if ! docker info >/dev/null 2>&1; then
  echo "Docker daemon is not available. Start Docker Desktop (or another Docker daemon) and try again." >&2
  exit 1
fi

echo "Starting local PostgreSQL container..."
docker compose up -d postgres
CONTAINER_ID="$(docker compose ps -q postgres)"
if [[ -z "$CONTAINER_ID" ]]; then
  echo "Could not find the local Compose PostgreSQL container" >&2
  exit 1
fi

echo "Waiting for PostgreSQL to become ready..."
until docker exec -i "$CONTAINER_ID" pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB" >/dev/null 2>&1; do
  sleep 1
done

# An existing database is NEVER modified by an ordinary restart. Any partial
# initialization fails closed, including enums/functions without completed tables.
SCHEMA_STATE="$(docker exec -i "$CONTAINER_ID" psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -tAc "
SELECT CASE WHEN
    EXISTS(SELECT 1 FROM pg_tables WHERE schemaname = 'public')
    OR EXISTS(SELECT 1 FROM pg_type WHERE typnamespace = 'public'::regnamespace AND typtype = 'e')
    OR EXISTS(SELECT 1 FROM pg_proc WHERE pronamespace = 'public'::regnamespace
        AND proname IN ('signals_allocate_index','review_assert_child_owner'))
THEN 'existing' ELSE 'empty' END;")"

if [[ "$SCHEMA_STATE" == "empty" ]]; then
  echo "Initializing an entirely fresh Iron Bro database..."
  # Guard the *actual* Drizzle DATABASE_URL target before any schema write.
  docker exec -i "$CONTAINER_ID" psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -v ON_ERROR_STOP=1 \
    < "$ROOT_DIR/shared/db/scripts/assertFreshDatabase.sql"
  DATABASE_URL="$DATABASE_URL" npm run db:push --workspace=@iron-bro/db
  docker exec -i "$CONTAINER_ID" psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -v ON_ERROR_STOP=1 \
    < "$ROOT_DIR/shared/db/scripts/installSignalIndexAllocation.sql"
elif [[ "$SCHEMA_STATE" == "existing" ]]; then
  echo "Found existing database; verifying without schema push or trigger reinstallation..."
else
  echo "Could not determine PostgreSQL schema state" >&2
  exit 1
fi

DATABASE_URL="$DATABASE_URL" npm run db:verify --workspace=@iron-bro/db

echo "Local PostgreSQL is ready."
echo "Local PostgreSQL target: ${POSTGRES_USER}@localhost:${POSTGRES_PORT}/${POSTGRES_DB}"
