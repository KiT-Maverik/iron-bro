# @art/db — Iron Bro signal database

A minimal Drizzle ORM PostgreSQL schema package. The old Art domain schema and historical migrations have been discarded **from this package**. No live database was modified.

## What remains

- `src/tables/signal.table.ts`: the sole persisted table, `signals`, with stable catalog identifiers, review text, source, categories, technology facets and timestamps.
- `src/tables/signalSourceCounts.view.ts`: an **illustrative materialized view** grouping signals by proposer; it is not review telemetry or a statistics system.
- `scripts/generateSafeSchemas/`: the existing Zod source-emitter, now reading **only** `Signals_Table` and producing `signal.schema.ts` (insert/select and date-serialized request/response contracts).
- `src/client.ts`: optional backend-only PostgreSQL pool and Drizzle connection.
- `/safe` exports types and generated Zod schemas; `/restricted` exports DB runtime definitions and the client.

The package name stays `@art/db` temporarily to avoid out-of-scope renaming of other workspaces. Other old Art application packages were intentionally not modified and may still import removed table contracts; repository-wide integration requires separate work.

## Commands

Run from `shared/db` after installing the monorepo dependencies:

```sh
npm run generate:safe-schemas  # no DB connection
npm run code:check-types       # regenerates, then typechecks
npm test                       # generator tests
npm run app:build              # regenerated Zod and compiled package
npm run db:generate            # creates a NEW initial migration from the new schema
```

The historical `drizzle/migrations` SQL and snapshots are deliberately absent. **Do not run `db:push` against an existing Art database**: dropping the old schema would be destructive. Choose a fresh Iron Bro database and set an explicit `DATABASE_URL` before any real database operation. Schema generation or typechecking requires no credentials.

The example materialized view is **not automatically refreshed on inserted or updated signals**. When deployed, refresh it explicitly and independently of ordinary signal reads. Creating a migration or refreshing a view does not happen in this PR.

The current table is for catalog signals only. Agent results, reports, privacy controls, and ranking infrastructure are separate future decisions under `/To-Dos`.
