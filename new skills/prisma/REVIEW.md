# Prisma skill-derived signals — editor handoff

**Stage:** extraction complete, **not editorially accepted**. Source `prisma/skills` at pinned commit `8bc720f16102b3acce16e789c027f19b26492e87` (2026-12-06 analysis). Exactly **25 draft signal records**, **8 unique pinned SKILL.md publication records**, no live registry/database modifications and no cross-source/catalog deduplication. See [SOURCE-COVERAGE.md](SOURCE-COVERAGE.md) for every skill and inspected reference paths.

## Candidate-to-evidence map

| Candidate (slug) | Specific source support / engineering mechanism | Editorial decision |
|---|---|---|
| `compute-background-job-relies-on-idle-process` | Compute scale-to-zero suspends timers and best-effort promises | PENDING |
| `compute-deploy-implicitly-targets-production` | Prisma Compute deploy without --stage targets production | PENDING |
| `compute-deploy-uses-stale-build-output` | Composer deploy packages existing build; command does not build | PENDING |
| `compute-handler-exceeds-first-byte-deadline` | Compute ingress cancels requests without first byte by 60 seconds | PENDING |
| `dependent-database-writes-escape-transaction` | transaction documentation requires the scoped tx client | PENDING |
| `destructive-prisma-command-without-confirmed-target` | AI checkpoint explicitly requires target inspection and specific human consent | PENDING |
| `interactive-transaction-held-open-across-slow-work` | interactive transaction options and short-transaction guidance | PENDING |
| `migration-history-marked-applied-without-reconciliation` | migrate resolve edits migration state; it does not run missing SQL | PENDING |
| `migration-shadow-database-not-isolated` | adapter factory must isolate, clean and never reuse primary DB | PENDING |
| `mongodb-upgrade-drops-transaction-atomicity` | Prisma 8 MongoDB removes Prisma $transaction; driver session must cover all writes | PENDING |
| `mongodb-upgrade-loses-index-parity` | cutover checklist explicitly enumerates parity of collection indexes | PENDING |
| `orm-upgrade-skips-behavioral-parity-checks` | upgrade checklist requires repository's existing before/after checks and runtime comparison | PENDING |
| `postgres-upgrade-without-migration-baseline` | Prisma 8 Compute databases build from migrations/app baseline | PENDING |
| `preview-environment-reuses-production-database` | Prisma Postgres Vercel Marketplace connection can bind production, preview and development to one writable database | PENDING |
| `prisma-client-created-per-request` | constructor reference shows reusable singleton/adapter lifecycle | PENDING |
| `prisma-compute-provisioning-removal-destroys-resource` | Composer removes a previously provisioned resource when the declaration disappears from the desired module graph | PENDING |
| `prisma-v7-upgrade-misses-explicit-environment-loading` | Prisma v7 no longer implicitly loads .env for CLI config | PENDING |
| `sql-adapter-erases-original-driver-errors` | originalCode/originalMessage and P2039 fallback mapping requirements | PENDING |
| `sql-adapter-reissues-commit-or-rollback` | adapter contract says commit/rollback hooks are cleanup, SQL driven via executeRaw | PENDING |
| `sql-adapter-result-mapping-loses-type-information` | adapter contract mandates column type alignment and precision preservation | PENDING |
| `sql-adapter-splits-migration-script-by-semicolons` | executeScript warns about SQL procedural and quoted semicolons | PENDING |
| `sql-adapter-transactions-share-a-connection` | adapter contract requires dedicated connection per active transaction | PENDING |
| `unbounded-nested-relational-query` | include/select and nested relation documentation show unrestricted result graphs | PENDING |
| `untracked-production-schema-push` | db push does not record migrations; migrate deploy consumes reviewed migration files | PENDING |
| `untrusted-input-interpolated-into-raw-sql` | raw-query guidance contrasts bindings with interpolated unsafe SQL | PENDING |

Every record contains all required prose (problem, mechanism, conditional consequences, evidence-based detection, scoped remediation with verification, and contextual exceptions), the six tech facets plus architecture styles, `source: 'ai'`, `reporter: null`, source-file provenance, and references to publication slugs resolved in `publications.ts`.

## Internal overlap and boundaries

- `untracked-production-schema-push` concerns unversioned live SQL changes; `postgres-upgrade-without-migration-baseline` concerns a specific ORM 8 migration format transition. Neither justifies a database reset.
- `destructive-prisma-command-without-confirmed-target` concerns authorization/target safety; `migration-history-marked-applied-without-reconciliation` concerns false state in the migration ledger.
- `dependent-database-writes-escape-transaction` concerns transaction client bypass in existing Prisma workflows; `mongodb-upgrade-drops-transaction-atomicity` concerns a particular removed API and session migration.
- `sql-adapter-transactions-share-a-connection` and `sql-adapter-reissues-commit-or-rollback` fail at different lifecycle boundaries; result mapping, script parsing, shadow isolation, and error mapping are independent observable contracts.
- `orm-upgrade-skips-behavioral-parity-checks` is a cross-version verification deficiency; `mongodb-upgrade-loses-index-parity` and the PostgreSQL migration baseline have narrower, separately testable mechanisms.
- `compute-deploy-implicitly-targets-production` is wrong environment selection, whereas `compute-deploy-uses-stale-build-output` is wrong artifact selection. `prisma-compute-provisioning-removal-destroys-resource` is unintended deletion of a managed data-bearing resource when a provisioning declaration changes. `compute-handler-exceeds-first-byte-deadline` is request response behavior; `compute-background-job-relies-on-idle-process` is durability of deferred work.

- `preview-environment-reuses-production-database` concerns isolation of the database trust boundary across separately deployed environments, unlike a mistaken CLI deployment target. The risk is not inferred merely from shared branding or resource type: the actual connection and permissions must be inspected.
- `orm-upgrade-skips-behavioral-parity-checks` is classified as **TST** because the primary failure is inadequate regression verification, not an already-established correctness defect. `mongodb-upgrade-loses-index-parity` was tightened to require missing or mismatched indexes, not just the absence of a verification checklist.

No duplicates were intentionally authored **within this source**. Potential overlap with published Iron Bro signals or parallel PRs is unassessed by design, reserved for integration reviewer. Distinct source evidence is not proof that a new catalog entity should be imported.

## Exclusions and unresolved caveats

- Deprecated compatibility names `prisma-postgres` and `prisma-database-setup`: zero candidates; aliases contain no new mechanisms.
- Generic connection provisioning, OAuth/CLI onboarding, CRUD recipes, schema formatting, and standalone provider setup commands were excluded as guidance rather than independently observable engineering problems. A concrete **environment-isolation** problem in Marketplace provisioning is retained as a distinct candidate.
- `db pull` overwriting local customizations, individual shell flags and MongoDB/ObjectId syntax traps were considered, but omitted in favor of stronger independently causal problems; integration review may request narrower evidence later.
- The Prisma 8 migration, Compute and MongoDB API assertions reflect **this pinned snapshot**; verify against installed versions before enforcing a signal. Third-party documentation linked from upstream is not automatically MIT-licensed.

## Standalone review and verification

Each candidate was read for (1) applicability based on actual code/config, (2) concrete data to inspect or reproduce, (3) an explicit non-bug counterexample, (4) causal risk when ignored, (5) scoped correction and verification, (6) independent source provenance, and (7) separation from adjacent candidate mechanisms. These are proposals, not a claim that integration reviewer has accepted them.

**Authoring compliance corrections:** the MongoDB index signal now requires an actual omitted/mismatched index; the ORM-upgrade parity-check signal uses TST; destructive-target inspection now explicitly forbids displaying credentials. Additional source-specific candidates cover shared production/preview databases and declarative Prisma Compute resource deletion. All 25 entries require case-by-case editorial disposition.

**Static checks:** source tree inventory checked against the 40-character SHA; candidate slugs were generated from distinct filenames, and 8 publication slugs/URLs were deduplicated. The candidate list is staged in `candidates/index.ts` and the proposed set is unregistered. **A full TypeScript/schema compilation was not executed:** this session accesses the repository via GitHub connector without an installed working tree/dependencies; the container cannot reach github.com to clone it. Do not count the `satisfies` declarations as a passed compiler check. The integration reviewer should run `npm run catalog:check-types`, schema validation and repository CI in a checked-out workspace.
