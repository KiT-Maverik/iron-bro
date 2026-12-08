# Signal and Signal Set scoring

Scoring data is stored on `signals` and `signal_sets`, three columns per table:
`weight`, `rating`, `performance_score`. These are **derived** values, never authored signal fields.
`signal_statistics` continues to hold the canonical per-parameter counters.

Version 1 points: fixed +5; confirmed +2 (only if not fixed); false positive -4;
irrelevant/trivial/won't fix/skipped -1. Other checked outcomes 0; withheld and served
are excluded. One reported check contributes at most one verdict. Signal-quality
feedback (`ai-slop`, etc.) is moderated separately, not converted to points.

The evaluated denominator counts first-time `checked` and `skipped` check records,
not `served` or `withheld`. Rating = weight / (evaluated + 20).
Performance score = rating * log10(1 + evaluated).

Set metrics are the arithmetic averages of current **unique member signals**.
Unreviewed members have zero scores. Empty sets also score zero. Books inherit
their linked set scores; no separate book columns exist.

## Migration and repair

After deploying this schema, apply the existing Drizzle `db:push` workflow
to add the six columns (existing rows default to zero). **For an existing
database with historical reviews**, build workspace dependencies and execute:

```sh
npm run app:build:dependencies
npm exec --workspace=@iron-bro/server -- tsx scripts/rebuildSignalScores.cli.ts
```

This operation takes a transaction and blocking locks on review and membership
tables so a concurrent report cannot invalidate the rebuild. It is idempotent.
Keep PostgreSQL `DATABASE_URL` configured and back up production before schema
changes. Do not run `db:init:fresh` on an existing database.

Ordinary reporting updates signal scores and all affected sets in the same
transaction as first-time statistics. The editorial catalog importer refreshes
set averages after replacing membership. All three write paths take the same
transaction-scoped PostgreSQL advisory lock first, so membership edits cannot
race score calculations or invert table-lock order. Changing point coefficients requires
bumping `SIGNAL_SCORING_VERSION` and rerunning the rebuild.
