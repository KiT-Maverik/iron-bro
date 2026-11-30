#!/usr/bin/env zsh
set -euo pipefail

ROOT_DIR="$(cd -- "$(dirname -- "$0")/../.." && pwd)"
cd "$ROOT_DIR"

if ! docker info >/dev/null 2>&1; then
  echo "Docker daemon is not running, so there is no local PostgreSQL container to stop."
  exit 0
fi

echo "Stopping local PostgreSQL container (data volume is preserved)..."
docker compose stop postgres

