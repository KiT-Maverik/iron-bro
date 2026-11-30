# @art/server

Express backend module for the monorepo.

## What It Does

- Serves API routes under `/api/*`.
- Verifies PostgreSQL connectivity on startup via `DATABASE_URL`.
- Uses PostgreSQL-backed repositories for persistence.
- Validates request/response payloads with schemas from `@art/contracts`.

Implemented resources:

- `arts`
- `users`
- `products`
- `offers`
- `propositions`
- `propositions/:propositionId/notes`

## Scripts

```bash
npm run dev
npm run build
npm run start
npm run code:check-types
npm run smoke
```

## Environment

- `PORT` (default: `4000`)
- `DATABASE_URL` (default for local dev: `postgresql://art:art@localhost:5432/art`)

## Quick Start

```bash
cd /Users/kit/projects/art
npm install
npm run db:start
npm run -w @art/server mocks:seed
npm run smoke
npm run build
npm run start:backend
```

## Testing

Backend integration tests now run against PostgreSQL, so make sure the local database is up first:

```bash
cd /Users/kit/projects/art
npm run db:start
npm run -w @art/server test
```
