# Anthropic Agent Skills — unpublished signal candidates

Pinned source: [anthropics/skills @ c82f95bc9d46711013adb11f692bcd915f559ce0](https://github.com/anthropics/skills/tree/c82f95bc9d46711013adb11f692bcd915f559ce0).

- `SOURCE-COVERAGE.md` — complete SKILL.md inventory, dispositions, actual inspections, license caveats.
- `SOURCE-REVIEW.json` — machine-readable reviewed snapshot and editorial status.
- `candidates/*.ts` — 17 unique PublishedSignalSeed candidates with source provenance.
- `candidates/index.ts` — source-only collection; not imported by the published registry.
- `publications.ts` — 11 canonical pinned skill/reference publication entries.
- `signal-set.ts` — proposed memberships in the existing canonical `company-anthropic` set (not a new set).
- `REVIEW.md` — evidence map, internal overlap and remaining verification gates.

Nothing here imports into the database or assigns a DB ID.
- `SOURCE-ATTRIBUTION.json` — verified official-source attribution and candidate company memberships.
- `curator-handoff/manifest.json` — 17 HOLD decisions, suspected matches, and pointers to provisional MCP JSON handoff.
- `tools/db-curator/handoffs/anthropic/` — 82 review-first JSON operation drafts and DB Curator agent instructions (not the live MCP queue).

## After cross-source integration deduplication

Original source extraction produced **18** candidates; **17** source-local candidate files remain after confirmed duplicates were merged into earlier canonical signals. Their supporting publications and source-specific test-set memberships were preserved through canonical slug references. This source's tracked DB Curator handoff now contains only deduplicated signal insert proposals (not database-approved records).

See [the integration deduplication registry](../INTEGRATION-DEDUPLICATION.json) for the canonical mapping. The local PostgreSQL comparison remains separate.
