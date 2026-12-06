# OpenAI Codex Skills — Iron Bro signal candidates

Independent, unregistered candidate extraction from [openai/skills](https://github.com/openai/skills) at the fixed commit `49f948faa9258a0c61caceaf225e179651397431` (2026-12-06); the pinned upstream README labels the repository deprecated.

- `SOURCE-COVERAGE.md`: inventory and per-skill inclusion/exclusion plus license notes.
- `SOURCE-REVIEW.json`: exact snapshot and review stage, not an editorial-acceptance flag.
- `candidates/*.ts`: 13 unique `PublishedSignalSeed` proposals.
- `publications.ts`: 10 typed, version-pinned source citations.
- `candidates/index.ts`: isolated staging array; not registered in a DB importer.
- `signal-set.ts`: draft suggestion to review alongside existing `company-openai` set.
- `REVIEW.md`: evidence mapping, internal overlaps, exclusions and outstanding validation.

No other source folder, global registry, database migration or published signal was changed.

Integration reviewer: current candidates now use canonical `recommendations` and existing `company-openai` set of type `ai-providers`. Review-first JSON handoff and suspected cross-source duplicates are documented under `tools/db-curator/handoffs/openai/` (not the active MCP queue).

- `SOURCE-ATTRIBUTION.json` — source owner and proposed existing `company-openai` set attribution.
- `curator-handoff/manifest.json` — 13 review-pending unique candidate decisions and pointers to the isolated DB Curator JSON handoff.

## After cross-source integration deduplication

Original source extraction produced **14** candidates; **13** source-local candidate files remain after confirmed duplicates were merged into earlier canonical signals. Their supporting publications and source-specific test-set memberships were preserved through canonical slug references. This source's tracked DB Curator handoff now contains only deduplicated signal insert proposals (not database-approved records).

See [the integration deduplication registry](../INTEGRATION-DEDUPLICATION.json) for the canonical mapping. The local PostgreSQL comparison remains separate.
