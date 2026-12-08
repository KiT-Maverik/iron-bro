# Prisma skill-derived signals — editor handoff

**Stage:** integration editorial review completed (GitHub staging only). Source `prisma/skills` at pinned commit `8bc720f16102b3acce16e789c027f19b26492e87` (2026-12-06 analysis). Originally **25 extracted candidate records**, now **20 active after five canonical enrichments**; all **8 pinned SKILL.md publications** remain. No live registry or database mutation. Cross-source GitHub candidate deduplication has been completed. See [SOURCE-COVERAGE.md](SOURCE-COVERAGE.md) for every skill and inspected reference paths.

## Candidate-to-evidence map

| Candidate (slug) | Specific source support / engineering mechanism | Editorial decision |
|---|---|---|
| `compute-background-job-relies-on-idle-process` | Compute scale-to-zero suspends timers and best-effort promises | NEW |
| `compute-deploy-implicitly-targets-production` | Prisma Compute deploy without --stage targets production | NEW |
| `compute-deploy-uses-stale-build-output` | Composer deploy packages existing build; command does not build | NEW |
| `compute-handler-exceeds-first-byte-deadline` | Compute ingress cancels requests without first byte by 60 seconds | NEW |
| `dependent-database-writes-escape-transaction` | transaction documentation requires the scoped tx client | NEW |
| `destructive-prisma-command-without-confirmed-target` | AI checkpoint explicitly requires target inspection and specific human consent | NEW |
| `interactive-transaction-held-open-across-slow-work` | interactive transaction options and short-transaction guidance | ENRICH |
| `migration-history-marked-applied-without-reconciliation` | migrate resolve edits migration state; it does not run missing SQL | NEW |
| `migration-shadow-database-not-isolated` | adapter factory must isolate, clean and never reuse primary DB | NEW |
| `mongodb-upgrade-drops-transaction-atomicity` | Prisma 8 MongoDB removes Prisma $transaction; driver session must cover all writes | NEW |
| `mongodb-upgrade-loses-index-parity` | cutover checklist explicitly enumerates parity of collection indexes | NEW |
| `orm-upgrade-skips-behavioral-parity-checks` | upgrade checklist requires repository's existing before/after checks and runtime comparison | NEW |
| `postgres-upgrade-without-migration-baseline` | Prisma 8 Compute databases build from migrations/app baseline | NEW |
| `preview-environment-reuses-production-database` | Prisma Postgres Vercel Marketplace connection can bind production, preview and development to one writable database | ENRICH |
| `prisma-client-created-per-request` | constructor reference shows reusable singleton/adapter lifecycle | ENRICH |
| `prisma-compute-provisioning-removal-destroys-resource` | Composer removes a previously provisioned resource when the declaration disappears from the desired module graph | NEW |
| `prisma-v7-upgrade-misses-explicit-environment-loading` | Prisma v7 no longer implicitly loads .env for CLI config | NEW |
| `sql-adapter-erases-original-driver-errors` | originalCode/originalMessage and P2039 fallback mapping requirements | NEW |
| `sql-adapter-reissues-commit-or-rollback` | adapter contract says commit/rollback hooks are cleanup, SQL driven via executeRaw | NEW |
| `sql-adapter-result-mapping-loses-type-information` | adapter contract mandates column type alignment and precision preservation | NEW |
| `sql-adapter-splits-migration-script-by-semicolons` | executeScript warns about SQL procedural and quoted semicolons | NEW |
| `sql-adapter-transactions-share-a-connection` | adapter contract requires dedicated connection per active transaction | NEW |
| `unbounded-nested-relational-query` | include/select and nested relation documentation show unrestricted result graphs | ENRICH |
| `untracked-production-schema-push` | db push does not record migrations; migrate deploy consumes reviewed migration files | ENRICH |
| `untrusted-input-interpolated-into-raw-sql` | raw-query guidance contrasts bindings with interpolated unsafe SQL | NEW |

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

No duplicates were intentionally authored within this source at extraction. The integration review subsequently reconciled five overlapping candidates with the already-merged GitHub corpus; PostgreSQL remains uninspected. Distinct source evidence is not proof that a new catalog entity should be imported.

## Exclusions and unresolved caveats

- Deprecated compatibility names `prisma-postgres` and `prisma-database-setup`: zero candidates; aliases contain no new mechanisms.
- Generic connection provisioning, OAuth/CLI onboarding, CRUD recipes, schema formatting, and standalone provider setup commands were excluded as guidance rather than independently observable engineering problems. A concrete **environment-isolation** problem in Marketplace provisioning is retained as a distinct candidate.
- `db pull` overwriting local customizations, individual shell flags and MongoDB/ObjectId syntax traps were considered, but omitted in favor of stronger independently causal problems; integration review may request narrower evidence later.
- The Prisma 8 migration, Compute and MongoDB API assertions reflect **this pinned snapshot**; verify against installed versions before enforcing a signal. Third-party documentation linked from upstream is not automatically MIT-licensed.

## Standalone review and verification

Each candidate was read for (1) applicability based on actual code/config, (2) concrete data to inspect or reproduce, (3) an explicit non-bug counterexample, (4) causal risk when ignored, (5) scoped correction and verification, (6) independent source provenance, and (7) separation from adjacent candidate mechanisms. These are proposals, not a claim that integration reviewer has accepted them.

**Authoring compliance corrections:** the MongoDB index signal now requires an actual omitted/mismatched index; the ORM-upgrade parity-check signal uses TST; destructive-target inspection now explicitly forbids displaying credentials. Additional source-specific candidates cover shared production/preview databases and declarative Prisma Compute resource deletion. All 25 entries have received case-by-case editorial dispositions documented in INTEGRATION-REVIEW.json.

**Static checks:** source tree inventory checked against the 40-character SHA; candidate slugs were generated from distinct filenames, and 8 publication slugs/URLs were deduplicated. The candidate list is staged in `candidates/index.ts` and the proposed set is unregistered. **A full TypeScript/schema compilation was not executed:** this session accesses the repository via GitHub connector without an installed working tree/dependencies; the container cannot reach github.com to clone it. Do not count the `satisfies` declarations as a passed compiler check. The integration reviewer should run `npm run catalog:check-types`, schema validation and repository CI in a checked-out workspace.

## Integration review — Prisma PR #175

Reviewed against integration HEAD `190f89413fd2d8104a67d84ad08f0dafced00a6a` and its 277 candidate files: **20 NEW, 5 ENRICH, 0 DUPLICATE-only, 0 REJECT, 0 HOLD**. The five semantic aliases were removed from active candidates; their Prisma publications were attached to earlier canonical source files and their set memberships remapped. This is not a claim of novelty against PostgreSQL.

| Removed candidate | Canonical | Mechanism |
|---|---|---|
| `interactive-transaction-held-open-across-slow-work` | `supabase/external-io-performed-while-holding-db-lock` | Same extended lock/connection lifetime caused by awaiting slow non-database work; Prisma adds interactive-transaction detection. |
| `prisma-client-created-per-request` | `supabase/database-connections-scale-with-each-request` | Repeated PrismaClient/adapter instantiation multiplies connection pools, the same resource exhaustion mechanism as the canonical signal. |
| `untracked-production-schema-push` | `supabase/schema-change-skips-project-migration-source` | Prisma db push on a migration-managed SQL environment is an untracked schema change missing from the authoritative migration source. |
| `preview-environment-reuses-production-database` | `cloudflare/preview-worker-writes-to-production-binding` | Nonproduction deployment retains access to writable production resources in violation of the intended environment trust boundary; Prisma adds Vercel Marketplace context. |
| `unbounded-nested-relational-query` | `addy-osmani/unbounded-list-endpoint` | Nested include graph fan-out is a specific case of unbounded ORM list materialization and response serialization. |

Prisma's existing registered `company-prisma` set has 25 reviewed membership JSON proposals; `prisma-agent-skills` is still an **unregistered** community-set suggestion. `INTEGRATION-REVIEW.json` records each candidate's publication links, operations and DB_CURATOR_CHECK hints. The Prisma handoff has **79** files (20 signals, 8 publications, 26 links and 25 company memberships). Four pre-existing canonical insert JSON files were refreshed and one Addy canonical insert and its two original publication records/links were newly staged; the existing Sentry source link was retained without duplication.

All 25 initial records were structurally inspected; candidate authoring keys were renamed to `recommendations`. The pinned source is independently verifiable. Real TypeScript compilation, Prettier, runtime Zod checks and GitHub CI were unavailable here: this is **static schema/consistency validation only**. No local MCP queue, preview, migration or PostgreSQL data was touched.
