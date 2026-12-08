# Cloudflare skills — integration-reviewed source candidates

Original [Cloudflare skills pinned source](https://github.com/cloudflare/skills/tree/47dfc2ce969bf62acf8bc231198ade4bb02712e0), Apache-2.0 repository license.

- **26 originally extracted** candidates; 21 independent active NEW signals, 1 DUPLICATE and 4 ENRICH cases, five redundant files removed.
- All 13 version-pinned Cloudflare publications retained; sources and company-cloudflare memberships mapped to the 24 canonical signal slugs.
- `REVIEW.md`: all 26 editorial decisions, duplication analysis and reasons.
- `SOURCE-COVERAGE.md` / `SOURCE-REVIEW.json`: honest 24/24 primary-skill screening, 15 inspected supporting references, and license caveats.
- `candidates/`: 21 reviewed TypeScript candidates using canonical `recommendations`.
- `signal-set.ts`: proposed memberships to existing canonical `company-cloudflare` set, not a duplicate set.
- `curator-handoff/`: 89 source-local JSON staging operations. The local DB Curator has not been invoked.

To verify types and Zod contracts in a local checkout with dependencies, use:

```sh
npm exec -- tsc --noEmit -p 'new skills/cloudflare/tsconfig.json'
npm exec -- tsx 'new skills/cloudflare/validate.ts'
```

These commands have **not** been executed in this connector-only environment; static field, publication reference and relationship checks are performed separately. No PostgreSQL queries, migrations or updates were made.
