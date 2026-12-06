# Prisma — source-scoped signal proposals

This folder contains **20 reviewed unregistered signal candidates** distilled from [Prisma's agent skills](https://github.com/prisma/skills/tree/8bc720f16102b3acce16e789c027f19b26492e87) at immutable commit `8bc720f16102b3acce16e789c027f19b26492e87`. This is independent engineering analysis, not an official Prisma rule set or a claim of endorsement.

- `candidates/*.ts`: one self-contained `PublishedSignalSeed` proposal per problem, plus provenance.
- `candidates/index.ts`: local ESM registry only, not an importer entry.
- `INTEGRATION-REVIEW.json`: editorial decisions for all 25 original candidates and DB Curator checks.
- `curator-handoff/pending/`: version-controlled, approved JSON operations (not the live local queue).
- `publications.ts`: 8 `PublicationSeed` records with direct pinned original `SKILL.md` links.
- `signal-set.ts`: unregistered suggested community set.
- `SOURCE-REVIEW.json`, `SOURCE-COVERAGE.md`: analyzed snapshot, licenses and source inventory.
- `REVIEW.md`: evidence map, overlaps, exclusions, reviewer tasks and validation limitations.

Editorial review against the GitHub integration corpus is complete. Local DB reconciliation, import authorization, full TypeScript/format/runtime checks and CI are separate steps.
