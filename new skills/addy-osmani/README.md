# Addy Osmani — source-scoped draft candidates

Extracted on 2026-12-06 from the immutable `addyosmani/agent-skills` commit `57d90c8b288b6d87787e6451f24af6e095ef4488` (source default branch `main`).

- 19 unique unpublished candidates, each in `candidates/<slug>.ts` (`PublishedSignalSeed`).
- `candidates/index.ts` is a local-only registry, not an active importer.
- 18 typed `PublicationSeed` entries in `publications.ts`, each pointing to a version-pinned original `SKILL.md`.
- `signal-set.ts` proposes an evidence-backed `legend-addy-osmani` set for separate editorial approval; it is not registered.
- `SOURCE-COVERAGE.md` inventories source skill coverage, supplementary references and licensing.
- `REVIEW.md` documents evidence, false-positive checks, internal overlaps and verification limitations.

No published catalog, live registries, migrations or database records were changed.

Integration review compares all 24 candidates against the 118-source-candidate baseline. Provisional JSON handoff and duplicate warnings are in `tools/db-curator/handoffs/addy-osmani/` (not the live MCP queue).

## After cross-source integration deduplication

Original source extraction produced **24** candidates; **19** source-local candidate files remain after confirmed duplicates were merged into earlier canonical signals. Their supporting publications and source-specific test-set memberships were preserved through canonical slug references. This source's tracked DB Curator handoff now contains only deduplicated signal insert proposals (not database-approved records).

See [the integration deduplication registry](../INTEGRATION-DEDUPLICATION.json) for the canonical mapping. The local PostgreSQL comparison remains separate.
