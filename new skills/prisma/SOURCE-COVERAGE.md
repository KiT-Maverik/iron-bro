# Prisma Skills — source coverage

- Repository: [prisma/skills](https://github.com/prisma/skills)
- Default branch: `main`; observed and **actually analyzed** revision: [`8bc720f16102b3acce16e789c027f19b26492e87`](https://github.com/prisma/skills/tree/8bc720f16102b3acce16e789c027f19b26492e87); observed 2026-12-06 (commit authored 2026-12-02).
- Immutable snapshot tree: **104 entries, 11 SKILL.md, 65 reference files**. All 11 skill documents were fetched and inspected. Reference paths were inventoried from the full tree; **24 directly relevant reference documents were opened and inspected**. Remaining 41 are inventory-only, not claimed as read or validated.
- Licensing: [repository LICENSE (MIT)](https://github.com/prisma/skills/blob/8bc720f16102b3acce16e789c027f19b26492e87/LICENSE); all 11 SKILL.md front matters explicitly declare `license: MIT`. No nested LICENSE files appear in this pinned tree. External Prisma docs and third-party links are independently licensed; they were not copied or used as original candidate sources. No upstream source tree is committed here.

## Complete SKILL.md inventory

| Original skill | Status and reason | Candidate count |
|---|---|---:|
| [prisma-cli](https://github.com/prisma/skills/blob/8bc720f16102b3acce16e789c027f19b26492e87/prisma-cli/SKILL.md) | Evaluated: destructive command safety, migration discipline and recovery | 3 |
| [prisma-client-api](https://github.com/prisma/skills/blob/8bc720f16102b3acce16e789c027f19b26492e87/prisma-client-api/SKILL.md) | Evaluated: raw SQL, transaction scope/duration, relation query shape, client lifecycle | 5 |
| [prisma-compute](https://github.com/prisma/skills/blob/8bc720f16102b3acce16e789c027f19b26492e87/prisma-compute/SKILL.md) | Evaluated: deployment target/build integrity and runtime lifecycle failures | 4 |
| [prisma-database-setup](https://github.com/prisma/skills/blob/8bc720f16102b3acce16e789c027f19b26492e87/prisma-database-setup/SKILL.md) | Ignored: deprecated compatibility alias, no independent mechanism | 0 |
| [prisma-driver-adapter-implementation](https://github.com/prisma/skills/blob/8bc720f16102b3acce16e789c027f19b26492e87/prisma-driver-adapter-implementation/SKILL.md) | Evaluated: custom adapter correctness, connection isolation, script execution, cleanup and diagnostic mapping | 6 |
| [prisma-mongodb-upgrade](https://github.com/prisma/skills/blob/8bc720f16102b3acce16e789c027f19b26492e87/prisma-mongodb-upgrade/SKILL.md) | Evaluated: transaction and index guarantees during version change | 2 |
| [prisma-orm-setup](https://github.com/prisma/skills/blob/8bc720f16102b3acce16e789c027f19b26492e87/prisma-orm-setup/SKILL.md) | Context-only: version/provider routing and connection setup; no distinct new engineering failure beyond other examined skills | 0 |
| [prisma-postgres-setup](https://github.com/prisma/skills/blob/8bc720f16102b3acce16e789c027f19b26492e87/prisma-postgres-setup/SKILL.md) | Context-only: account provisioning and onboarding; no independent code-review failure | 0 |
| [prisma-postgres-upgrade](https://github.com/prisma/skills/blob/8bc720f16102b3acce16e789c027f19b26492e87/prisma-postgres-upgrade/SKILL.md) | Evaluated: migration baselining and behavior-preserving client rewrite | 2 |
| [prisma-postgres](https://github.com/prisma/skills/blob/8bc720f16102b3acce16e789c027f19b26492e87/prisma-postgres/SKILL.md) | Ignored: deprecated compatibility alias, superseded by postgres setup | 0 |
| [prisma-upgrade-v7](https://github.com/prisma/skills/blob/8bc720f16102b3acce16e789c027f19b26492e87/prisma-upgrade-v7/SKILL.md) | Evaluated: explicit environment loading after major upgrade | 1 |

All 11 skill documents were accessible. The repository's AGENTS.md, README.md and root LICENSE were also consulted for scope and license.

## Reference files inspected in detail (24 of 65)

- `prisma-cli/references/`: `agent-safety.md`, `db-pull.md`, `db-push.md`, `migrate-deploy.md`, `migrate-dev.md`, `migrate-reset.md`, `migrate-resolve.md` (7)
- `prisma-client-api/references/`: `constructor.md`, `query-options.md`, `raw-queries.md`, `relations.md`, `transactions.md` (5)
- `prisma-compute/references/`: `deploy-cli-and-ci.md`, `deploy-on-push.md`, `runtime-requirements.md` (3)
- `prisma-mongodb-upgrade/references/`: `client-api-mapping.md`, `migrations-mapping.md`, `schema-contract-mapping.md`, `verify-cutover-checklist.md` (4)
- `prisma-postgres-upgrade/references/`: `adopt-schema-and-migrations.md`, `client-api-mapping.md`, `verify-upgrade-checklist.md` (3)
- `prisma-upgrade-v7/references/`: `env-variables.md`, `schema-changes.md` (2)

The custom SQL adapter skill contains its contract rules inline and has no `references/` directory in this snapshot. Other inventoried reference files were not exhaustively read: CLI command lookup (13), client operators/filters/method details (3), Compute operational/setup/provisioning guides (8), MongoDB decision/other verification files (1), ORM provider-specific setup files (8), Postgres setup/provisioning guides (3), Prisma v7 upgrade subtopics (5) — counts are thematic, not a second exact inventory and may overlap. They are excluded from claims of inspected content. A later integration reviewer may widen coverage for additional candidate mechanisms.

## Attribution and boundaries

Every candidate cites one or more version-pinned original `SKILL.md` publications. Specific examined reference paths are recorded separately in each candidate's `provenance.sourcePaths`. Independent wording only; the referenced instructions are not redistributed. This draft does not assert that Prisma endorses any signal, that all reference files were read, or that any candidate was accepted/deduplicated against Iron Bro's catalog.
