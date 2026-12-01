# `@iron-bro/contracts` — Iron Bro wire contracts

Zod schemas define validated boundaries. The active entries are `mcp/` (MCP tool input/output) and `api/` (HTTP input/output). Public contract types are **derived from those schemas**, not maintained separately.

## Conventions

- **One operation per file:** `api/signals/listSignals.ts` and `api/signals/getSignal.ts` independently export input and output Zod schemas plus their inferred TypeScript types.
- **Share only reusable fields:** `api/signals/common.ts` contains public signal and summary projections. Reuse existing generated `@iron-bro/db/safe` schemas/constraints instead of redeclaring DB fields.
- **Keep transport schemas separate from persistence:** `api/mcp.ts` reuses the public MCP tool schemas; `api/signals/` describes public UI reads. Neither package needs restricted Drizzle tables or raw SQL.
- **Validate at boundaries:** clients validate inputs and responses; backend routes validate HTTP parameters before executing queries. Schema declarations alone do not test route behavior.
- **Tests should establish behavior:** no test file merely to assert Zod's built-in `.min`, `.max`, or enum behavior. Test custom validation interactions or serialization semantics only when they have meaningful additional risk.
- **Don't import legacy Art domains:** old auth, commerce, product, offer, proposition, generic MUI pagination and nested-filter schemas are not part of the Iron Bro API.

Endpoint-specific backend handlers and their adjacent tests live under `backend/server/routes/visitor/signals/<operation>/`. Both backend and client consume canonical route constants from `@iron-bro/api`.

The retired Art files were kept temporarily as organizational examples. Current Iron Bro contracts, routes and clients now establish those conventions. The older auth/refresh and generic filtering designs have no validated Iron Bro use case; avoid resurrecting them by copying historical code. Git history retains them if research becomes necessary.
