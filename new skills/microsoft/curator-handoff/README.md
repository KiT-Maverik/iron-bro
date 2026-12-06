# Microsoft DB Curator handoff

Reviewed 16 original source candidates at microsoft/skills@47eb3888eb42aef074fcb617931bf6e5934e45d9. After semantic dedup: 12 NEW, 1 DUPLICATE and 3 ENRICH; 4 original duplicate TypeScript files removed. Anthropic and Addy Osmani canonical signal content plus their tracked staging inserts were enriched, without creating redundant inserts or changing signal identities.

Prepared 52 source-local JSON operations: 12 signal inserts, 8 publication inserts, 17 citation links and 15 memberships in existing company-microsoft set. See manifest.json for mapping.

Not applied or previewed in PostgreSQL. The local curator must verify real database duplicates and publication identities, schema readiness and conflicts. Upstream coverage remains partial: 8 source skills evidence-reviewed, 12 screened for context and 195 inventory-only.
