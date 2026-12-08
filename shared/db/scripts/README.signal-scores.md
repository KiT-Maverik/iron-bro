# Signal and Signal Set scoring

Scoring data is stored on `signals` and `signal_sets`, three established columns per table:
`weight`, `rating`, `performance_score`, plus nullable `consensus_score`. These are **derived** values, never authored signal fields.
`signal_statistics` continues to hold the canonical per-parameter counters.

Version 1 points: fixed +5; confirmed +2 (only if not fixed); false positive -4;
irrelevant/trivial/won't fix/skipped -1. Other checked outcomes 0; withheld and served
are excluded. One reported check contributes at most one verdict. Signal-quality
feedback (`ai-slop`, etc.) is moderated separately, not converted to points.

The evaluated denominator counts first-time `checked` and `skipped` check records,
not `served` or `withheld`. Rating = weight / (evaluated + 20).
Performance score = rating * log10(1 + evaluated).

Weight, Rating and Performance Score for sets are averages of **unique members**;
unreviewed members have zero for those three scores. Empty sets score zero
on those dimensions. Consensus is separately nullable and only averages members
with comparable verdict pairs. Books inherit
their linked set scores; no separate book columns exist.

## Migration and repair

For existing databases with the original three scores installed, first apply
the additive, explicitly versioned SQL migration for agent verdicts documented
in `../README.md` (do not run `db:push --force` on populated databases).
Then build workspace dependencies and execute:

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

## Agent/owner Consensus

`consensus_score` is a fourth persisted analytic dimension on each Signal
and an aggregate across Signal Set members. It does **not** modify Weight,
Rating or Performance Score coefficients. It compares only explicit
`review_checks.agent_suggested_verdict` with the owner's final substantive
`user_verdict` where the finding was checked and suspected. Skipped, withheld,
missing, deferred-to-human and non-substantive comparisons do not count. An agent's
deferred-to-human records an actual handoff of the suspected finding to a human,
with the agent relying on that person's verdict instead of making its own.
It is neither independent agreement nor a withholding event. MCP instructions prohibit copying the owner's verdict; in
this initial protocol, independence is self-reported rather than cryptographically proven.

For (m) matching verdict pairs and (n) comparable pairs, Consensus =
`100 * (m + 10) / (n + 20)`. If `n = 0` the value is NULL. The prior is a
neutral 50% midpoint, dampening scores derived from very few evaluations.
For sets, average member scores where defined (never turn unavailable into
zero). Rebuilds derive all counts from original `review_checks` and preserve
immutability of previously accepted reports.

Populated upgrades must run `migrateAgentVerdictConsensus.sql` **before**
starting any application using the new columns, reinstall
`installSourceAffiliations.sql` so its SECURITY DEFINER score propagation
includes Consensus, then execute the same `rebuildSignalScores.cli.ts`
repair command shown above.
