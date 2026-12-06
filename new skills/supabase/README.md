# Supabase Agent Skills — integration-reviewed candidates

Original [supabase/agent-skills@c9be0e931b7930f7d02126d04774d904c381e7d7](https://github.com/supabase/agent-skills/tree/c9be0e931b7930f7d02126d04774d904c381e7d7), MIT. Two primary SKILL.md files, 31 PostgreSQL rule references and 7 auxiliary files inspected; third-party linked pages not fully audited.

From **41 original hypotheses**, **33 active NEW signals**, **2 DUPLICATE**, **6 ENRICH**; eight duplicate TS files removed and one misnamed random-primary-key candidate renamed. See `REVIEW.md` for all original candidates, decisions and canonical destinations.

- `candidates/`: 33 self-contained TypeScript seeds with current `recommendations` field.
- `publications.ts`: two pinned Supabase publications with verified publisher attribution.
- `SOURCE-REVIEW.json` and `SOURCE-COVERAGE.md`: snapshot, provenance, licensing and source coverage.
- `signal-set.ts`: `supabase-agent-skills` and `company-supabase` **unregistered** set proposals, with 38 canonical membership proposals but no queued set inserts.
- `curator-handoff/`: 75 source-local JSON operations and per-original-candidate manifest. These are not in the operator's local MCP queue.

Run these checks in a dependency-installed checkout (not run in this GitHub-only environment):

```bash
npm ci --no-audit --no-fund
npm run -w @iron-bro/db generate:safe-schemas
npm exec -- tsc --noEmit -p 'new skills/supabase/tsconfig.json'
npm exec -- tsx 'new skills/supabase/validate-candidates.ts'
```

No production DB writes, local pending copy or preview occurred. Integration PR #160 remains open.
