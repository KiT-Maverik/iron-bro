# Supabase source coverage — pinned inspection

- **Repository:** [supabase/agent-skills](https://github.com/supabase/agent-skills); verified default branch `main`.
- **Analyzed Git commit:** `c9be0e931b7930f7d02126d04774d904c381e7d7` (GitHub commit timestamp 2026-10-02T12:34:48Z; observed/reviewed 2026-12-06). This is a fixed snapshot, not a moving HEAD.
- **Tree inventory:** 74 Git tree entries (61 blobs); full recursive tree listing was accessible, not truncated.
- **Reviewed:** 2 full `SKILL.md` documents; 31 PostgreSQL rule references; 7 auxiliary skill/reference/release files; 3 root context files. All 2 skill manifests and 31 rule references were accessible. Candidates: 41.
- **License:** repository `LICENSE` is MIT (copyright Supabase 2026); the PostgreSQL skill explicitly declares `license: MIT`, the Supabase skill inherits repository-level licensing. No per-file license overrides were found in these inspected skill/reference files. Do not assume third-party linked docs have the same license. Candidate text is independent, not copied source prose.
- **Out of scope:** binary assets, CI/release configuration and scripts in the upstream repository are not skills or engineering-problem evidence. The two shipped skill directories were exhaustively inventoried; feedback workflows and editorial templates are labeled rather than silently discarded.

## File-by-file decisions

| Pinned source file | Treatment | Why / candidate linkage |
|---|---|---|
| `supabase/SKILL.md` | **Signal-producing** | Reviewed full skill and section-level guidance; 16 linked candidates |
| `postgres/SKILL.md` | **Signal-producing** | Reviewed full skill and section-level guidance; 26 linked candidates |
| `postgres/references/advanced-full-text-search.md` | Signal-producing | Candidate evidence for `substring-scans-used-for-token-search` |
| `postgres/references/advanced-jsonb-indexing.md` | Signal-producing | Candidate evidence for `jsonb-query-uses-incompatible-index-operators` |
| `postgres/references/conn-idle-timeout.md` | Signal-producing | Candidate evidence for `idle-in-transaction-sessions-retain-locks` |
| `postgres/references/conn-limits.md` | Signal-producing | Candidate evidence for `database-connections-scale-with-each-request` |
| `postgres/references/conn-pooling.md` | Signal-producing | Candidate evidence for `database-connections-scale-with-each-request`, `named-prepared-statements-assume-sticky-session` |
| `postgres/references/conn-prepared-statements.md` | Signal-producing | Candidate evidence for `named-prepared-statements-assume-sticky-session` |
| `postgres/references/data-batch-inserts.md` | Signal-producing | Candidate evidence for `bulk-ingest-performs-one-transaction-per-row` |
| `postgres/references/data-n-plus-one.md` | Signal-producing | Candidate evidence for `per-record-dependent-reads-create-n-plus-one-queries` |
| `postgres/references/data-pagination.md` | Signal-producing | Candidate evidence for `unbounded-offset-pagination-degrades-on-deep-pages` |
| `postgres/references/data-upsert.md` | Signal-producing | Candidate evidence for `select-then-insert-allows-duplicate-race` |
| `postgres/references/lock-advisory.md` | Context-only | Context-only: advisory locking is an optional coordination technique, not an intrinsic defect |
| `postgres/references/lock-deadlock-prevention.md` | Signal-producing | Candidate evidence for `multirow-transaction-lock-order-inconsistency` |
| `postgres/references/lock-short-transactions.md` | Signal-producing | Candidate evidence for `external-io-performed-while-holding-db-lock`, `idle-in-transaction-sessions-retain-locks` |
| `postgres/references/lock-skip-locked.md` | Signal-producing | Candidate evidence for `parallel-job-workers-block-on-first-queued-row` |
| `postgres/references/monitor-explain-analyze.md` | Signal-producing | Candidate evidence for `unattributed-production-database-query-cost` |
| `postgres/references/monitor-pg-stat-statements.md` | Signal-producing | Candidate evidence for `unattributed-production-database-query-cost` |
| `postgres/references/monitor-vacuum-analyze.md` | Signal-producing | Candidate evidence for `planner-statistics-stale-after-data-distribution-change` |
| `postgres/references/query-composite-indexes.md` | Signal-producing | Candidate evidence for `composite-index-prefix-mismatches-workload` |
| `postgres/references/query-covering-indexes.md` | Signal-producing | Candidate evidence for `heap-fetch-heavy-query-with-uncovered-index` |
| `postgres/references/query-index-types.md` | Signal-producing | Candidate evidence for `jsonb-query-uses-incompatible-index-operators` |
| `postgres/references/query-missing-indexes.md` | Signal-producing | Candidate evidence for `foreign-key-lookup-unindexed-during-parent-deletion`, `frequent-selective-query-without-usable-index` |
| `postgres/references/query-partial-indexes.md` | Signal-producing | Candidate evidence for `full-index-bloated-by-irrelevant-rows` |
| `postgres/references/schema-constraints.md` | Context-only | Context-only: focuses on invalid ADD CONSTRAINT IF NOT EXISTS syntax/idempotent migration technique, not a distinct recurring engineering problem |
| `postgres/references/schema-data-types.md` | Signal-producing | Candidate evidence for `absolute-instants-stored-as-local-timestamps`, `monetary-values-stored-without-exact-decimal-semantics` |
| `postgres/references/schema-foreign-key-indexes.md` | Signal-producing | Candidate evidence for `foreign-key-lookup-unindexed-during-parent-deletion` |
| `postgres/references/schema-lowercase-identifiers.md` | Signal-producing | Candidate evidence for `quoted-schema-identifiers-mismatch-application-sql` |
| `postgres/references/schema-partitioning.md` | Signal-producing | Candidate evidence for `large-retention-table-deletion-causes-operational-spikes` |
| `postgres/references/schema-primary-keys.md` | Signal-producing | Candidate evidence for `sequential-id-policy-hurts-write-heavy-index-locality` |
| `postgres/references/security-privileges.md` | Signal-producing | Candidate evidence for `app-database-role-granted-unnecessary-privileges` |
| `postgres/references/security-rls-basics.md` | Signal-producing | Candidate evidence for `exposed-table-without-row-level-security` |
| `postgres/references/security-rls-performance.md` | Signal-producing | Candidate evidence for `rls-policy-repeats-stable-identity-work-per-row` |
| `postgres/CHANGELOG.md` | Context-only | Release chronology for context only, not independent defect evidence |
| `postgres/references/_contributing.md` | Context-only | Skill-writing templates/sections/editorial guidance, not project problems |
| `postgres/references/_sections.md` | Context-only | Skill-writing templates/sections/editorial guidance, not project problems |
| `postgres/references/_template.md` | Context-only | Skill-writing templates/sections/editorial guidance, not project problems |
| `supabase/CHANGELOG.md` | Context-only | Release chronology for context only, not independent defect evidence |
| `supabase/assets/feedback-issue-template.md` | Context-only | User feedback and issue-template workflow, not code quality evidence |
| `supabase/references/skill-feedback.md` | Context-only | User feedback and issue-template workflow, not code quality evidence |
| `README.md` | Context-only | Skill inventory and installation guide |
| `AGENTS.md` | Context-only | Contributor and agent workflow guidance |
| `LICENSE` | Context-only | Repository-wide MIT notice |

## Source qualifications

The upstream examples are teaching aids, not automated proof of a defect. Several numeric performance claims and broad prescriptions in reference frontmatter are not repeated as guarantees. In particular, SQL index selection depends on query distribution and plans, RLS UPDATE may inherit its USING condition as WITH CHECK when omitted, transaction poolers can support prepared statements depending on configuration, and full-text search does not preserve arbitrary substring semantics. These caveats are reflected in the candidate detection/exception sections.

This document records **extraction coverage only**, not editorial acceptance or catalog deduplication.

## Integration review update

All 41 original source hypotheses have been compared with already integrated GitHub candidates. This review reclassifies 8 as source/corpus duplicates and leaves 33 active. The source inspection scope remains **2 of 2 SKILL.md files, 31 PostgreSQL rule references and 7 auxiliary files**, with no claim to inspect every linked external document. Upstream `main` at completion was c9be0e931b7930f7d02126d04774d904c381e7d7. Renamed original candidate `sequential-id-policy-hurts-write-heavy-index-locality` to `random-primary-keys-degrade-write-heavy-index-locality` because the problem is random B-tree key locality, not use of sequential IDs. Original source-reference evidence and filenames in the historical table are preserved as extraction provenance, not as live candidate filenames.
