# Supabase Agent Skills — candidate extraction

Editorial staging for [PR #174](https://github.com/KiT-Maverik/iron-bro/pull/174). Source is [supabase/agent-skills at pinned commit c9be0e931b7930f7d02126d04774d904c381e7d7](https://github.com/supabase/agent-skills/tree/c9be0e931b7930f7d02126d04774d904c381e7d7), not moving `main`.

- `candidates/` — 41 independent, typed, unregistered proposed Iron Bro signal seeds.
- `publications.ts` — two typed records pointing to pinned upstream `SKILL.md` files.
- `signal-set.ts` — draft, unregistered thematic set.
- `SOURCE-COVERAGE.md` — full two-skill and 31-reference inventory, license, included and excluded guidance.
- `REVIEW.md` — per-candidate evidence, internal overlaps, verification and integration handoff.
- `SOURCE-REVIEW.json` — machine-readable snapshot/status: not an approval.

Nothing in this folder is wired into migrations, production catalog imports or any runtime code. Integration reviewer must selectively deduplicate and approve candidates before use.

## Reproducible validation (from repository root)

The existing `npm run catalog:check-types` only covers `db-migrations/` and `shared/db/`; it does **not** include this editorial source folder. After checking out this PR and installing dependencies:

```bash
npm ci --no-audit --no-fund
npm run -w @iron-bro/db generate:safe-schemas
npm exec -- tsc --noEmit -p 'new skills/supabase/tsconfig.json'
npm exec -- tsx 'new skills/supabase/validate-candidates.ts'
```

The scoped TypeScript check covers all 41 staged candidate files, publication metadata, and validator. The second command parses each candidate with the real `SignalAuthoring_Schema` and every publication with `PublicationSeed_Schema`, checks distinct slugs and URLs, source metadata and registry completeness. These commands are documented for the integration reviewer; they were **not executed** in the connector-only editing session.
