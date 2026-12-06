# Reviewed Google DB Curator handoff

15 extracted candidates from google/skills@7507b18716900c8487958108079091f1fd7d86c2, 14 active NEW and 1 ENRICH. `evaluation-quality-gate-weakened-to-mask-regressions` is physically removed; it has been consolidated into the existing `ci-quality-gates-silenced-by-test-skips` seed and staged insert. Source citations and company-google membership point at that canonical slug. No redundant insert or hypothetical DB update.

Prepared 54 valid-shape source-local JSON operations: 14 signal inserts, 9 publications, 16 publication associations and 15 company-google memberships. See manifest.json. The parent catalog already contains the company-google set definition.

The local DB Curator must compare against actual PostgreSQL entries and deduplicate catalog-wide before choosing operations. Local pending queue, preview and DB were not accessed. The original upstream review was partial (24 of 233 skills screened); remaining 209 were inventoried only and are not classified as irrelevant.
