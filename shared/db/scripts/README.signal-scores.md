# Signal and Signal Set scoring

Scoring data is stored on `signals` and `signal_sets`, three established columns per table:
`weight`, `rating`, `performance_score`, plus nullable `consensus_score`. These are **derived** values, never authored signal fields.
`signal_statistics` continues to hold the canonical per-parameter counters.

Version 2 points: a completed fix +5; any positive owner disposition
(`fix-now`, `put-in-backlog`, `too-expensive-to-fix`) +2 when not already fixed;
false positive -4; irrelevant, trivial, not worth fixing and skipped -1;
spam 0. `wont-fix` as an actual fix status no longer turns an accepted,
expensive finding negative. Legacy `confirmed` owner records are kept in
populated databases without inventing an action; new MCP reports cannot use it.
Withheld and served are excluded. One reported check contributes at most
one outcome. Signal-document feedback is a separate moderation dimension.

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

`consensus_score` is a fourth derived dimension. The agent independently
recommends exactly one of three positive dispositions for each checked suspected
finding: `fix-now`, `put-in-backlog`, or `too-expensive-to-fix`. Omit the
recommendation entirely on skipped, non-suspected or withheld checks; NULL is
not a fourth agent verdict. The owner may choose the same three positive
values or reject the finding as `false-positive`, `irrelevant`, `trivial`,
`spam`, or `not-worth-fixing`. A negative owner verdict is a comparable
**disagreement**; a different positive disposition is also a disagreement.
The denominator includes all checked suspected findings with an agent action
and a substantive owner verdict, positive or negative. The numerator counts
exact matches only. Missing, skipped, withheld and historical NULL
recommendations are not comparable. MCP instructions prohibit copying owner
verdicts; independence remains self-reported in this first protocol.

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
