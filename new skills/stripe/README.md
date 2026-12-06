# Stripe AI skills — candidate staging

These 18 integration-reviewed active signal candidates (from 23 original proposals) derive from the immutable Stripe AI snapshot `6a71a48307fbae89b1b8dc414c2e040a9e633606`.

- `SOURCE-COVERAGE.md`: source inventory, licensing, reviewed/ignored skills and mirrored provider copies.
- `SOURCE-REVIEW.json`: analyzed commit, coverage counts and validation status.
- `INTEGRATION-REVIEW.json`: recorded 23 editorial outcomes, 5 canonical enrichments and DB checks.
- `curator-handoff/pending/`: 74 source-local, strict JSON operations, not the live local MCP queue.
- `publications.ts`: 6 typed publications linking directly to version-pinned original skills.
- `candidates/*.ts`: one `PublishedSignalSeed` proposal and source provenance per problem.
- `candidates/index.ts`: isolated registry, not imported by the database.
- `signal-set.ts`: editorial set suggestion, **not** a live signal set.
- `REVIEW.md`: candidate-to-source evidence, overlap analysis, omissions and test results.

Semantic deduplication against the integration-parent GitHub corpus is complete. Local PostgreSQL catalog matching and specifically authorized database imports remain separate; no runtime compiler/CI pass is claimed.
