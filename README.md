# Iron Bro — engineering review signals

**183 proposed engineering review signals** collected from the Iron Bro planning discussions. The catalog is provisional; website, MCP, and API development is tracked separately.

**These are review signals, not universal prohibitions.** A practice that resembles an anti-pattern may be a conscious project-specific trade-off. Iron Bro should point to what deserves investigation, explain the potential risk and exceptions, and leave the decision to fix or retain it to the user.

- Source files: [signals/](signals/)
- Human-readable authoring rules: [signals/KNOWLEDGE-CONTRACT.md](signals/KNOWLEDGE-CONTRACT.md)
- Project ideas and decisions, separate from individual anti-patterns: [PROJECT-NOTES.md](PROJECT-NOTES.md)
- Future website/API ideas (one file per idea, not approved tasks): [To-Dos/](To-Dos/)

Existing migrated records retain their stable category-scoped IDs and legacy `AP-xxx` identifiers. New records use category-scoped IDs without inventing historical legacy identifiers. Proposals are **not automatically proven**; `source` is `human` for user-raised or user-confirmed real-experience patterns and `ai` for other assistant proposals; `basis` records observed/theoretical support separately and is not independent validation.

Each record retains a compact summary and only the explanatory sections that add distinct value. Do not repeat summary or problem text to satisfy a template. Richer examples and legitimate exceptions are preferable to boilerplate.

## Workspace package names

The monorepo's npm root is `iron-bro`. Current workspace packages use the
`@iron-bro/` scope, consistently in manifests, TypeScript imports, package
exports and scripts:

| Workspace path | npm package |
| --- | --- |
| `shared/db` | `@iron-bro/db` |
| `shared/contracts` | `@iron-bro/contracts` |
| `shared/api` | `@iron-bro/api` |
| `shared/api-hooks` | `@iron-bro/api-hooks` |
| `backend/server` | `@iron-bro/server` |
| `frontend/web` | `@iron-bro/web` |
| `frontend/gallery` | `@iron-bro/gallery` (legacy Art application, not yet migrated) |

Re-run `npm ci` from the repository root after checking out the rename so
npm regenerates workspace symlinks. Only the root `package-lock.json` is
authoritative; the stale nested gallery lockfile and accidentally tracked
`node_modules` links are removed.

The rename changes npm identities, not business entities or persisted data.
Legacy Art models remain historical, and local PostgreSQL settings such as
`POSTGRES_DB=art` are intentionally not changed here; migrating existing
databases is a separate, data-sensitive operation. The legacy gallery still
contains old Art application code and may not build against retired contracts
until that application is explicitly removed or migrated.
