# TODO — Audit duplicated constraints and constants across workspaces

**Status:** Pending, repository-wide audit. This is a research and consolidation task, not an assertion that every duplicated literal is a defect.

## Problem

Domain invariants such as profile field lengths, slug/alias patterns, allowed enum values, reserved names, reporting constraints, and default limits can drift when independently hardcoded in PostgreSQL checks, Drizzle schemas, generated schemas, backend services, MCP tools, registration endpoints, Next.js BFFs, frontend forms, tests, and scripts.

**Observed example:** Iron Bro identity fields were independently specified in `shared/db/src/tables/agentIdentity.table.ts`, `shared/db/src/tables/registrationDraft.table.ts`, registration API, profile-edit API, and `IronbroProfile.tsx`. The `shared/db/src/constants` architecture exists but those particular limits had not been centralized. PR #264 addresses the Iron Bro profile case only; do not assume this fixes the repository-wide issue.

## Investigation

- [ ] Inventory domain constants, constraints, regexes, enums, min/max lengths, defaults, reserved values and numeric limits across `shared/*`, `backend/*`, `frontend/*`, `tools/*`, and SQL migrations. Focus first on duplicated *domain meaning*, not identical numbers without related semantics.
- [ ] Identify each invariant's authoritative definition and all copies/usages. Distinguish reusable validation rules from transport limits, application configuration, security policies, database invariants, and intentional UI-only constraints.
- [ ] Check whether each reusable invariant has a dedicated, clearly named module under the owning package (for DB-backed data, usually `shared/db/src/constants/*.constraints.ts`) and is exported through the appropriate browser-safe or restricted entry point.
- [ ] Ensure frontends, server validators, MCP schemas, Drizzle definitions and current schema install/migration paths derive their limits from the authoritative rule where technically possible. PostgreSQL cannot import runtime TS values: explicitly verify migrations/check constraints match the canonical contract.
- [ ] Audit any generated Zod schemas and build steps so that generation does not silently reintroduce duplicate or stale rules.
- [ ] Write cross-layer regression/contract tests which fail if validation and DB behavior drift. Include boundary values, Unicode/trim semantics, and regex differences (JS vs PostgreSQL), not just happy paths.
- [ ] Deduplicate only confirmed redundancies. Preserve justified compatibility aliases, layer-specific safeguards and existing data migration semantics; avoid moving backend secrets or restricted types into browser-safe packages.
- [ ] Record discoveries as separate actionable changes/PRs if large; never blanket-replace unrelated literals.

## Acceptance criteria

1. A documented inventory of audited invariants and their canonical files, consumers and remaining intentional exceptions.
2. Reusable domain constants have one authoritative definition in an appropriate module, with only necessary platform-specific projections.
3. Frontend, backend, MCP and DB boundary tests detect behavioral drift.
4. No regressions in browser-safe imports, published schema compatibility, auth/security rules or existing data.

**Related:** PR #264 — Iron Bro profile editor and shared identity validation.
