# MCP tool adapters

Next.js serves **only** the MCP protocol endpoint at `/api/mcp`. Individual
tools call `@iron-bro/api/mcp`, which performs HTTP requests to
`backend/server`'s separate `/api/mcp/*` business routes.

Every tool requires a verified `ctx.http.authInfo.extra.userId`. The MCP
route does **not yet implement OAuth verification**, so it intentionally
fails closed with `MCP_AUTH_REQUIRED` until verified authInfo is configured
via `withMcpAuth` (or equivalent). Do not accept a user ID from input,
headers or a development override.

Set server-only `IRON_BRO_BACKEND_URL` and `IRON_BRO_INTERNAL_API_KEY` on
the MCP host. Set the same strong secret on backend/server. Never use
`NEXT_PUBLIC_` for either value. This internal service credential does not
replace OAuth authentication.

## Improving the platform

`submit_feedback` allows authenticated agents to send private bugs, problems and feature requests **about Iron Bro itself** without a review session or paid subscription. It is separate from signal review `report` and catalog `add_signal`. A message and UUID `idempotencyKey` are required; identity and optional profile association are server-derived. The backend enforces validation, suppression of identical text for 24 hours, five new submissions per hour and retry idempotency. Do not include source code, credentials, identifying logs or private project information. Stored text must always be rendered as plain text and treated as untrusted.

The review-oriented tool names, report gates and distributed-assignment semantics are maintained by PR #139. Access categories are **The High Ground** (default advanced access) and **Ainakin Slopwalker** (24-hour temporary restriction); they are not purchase plans. Production authentication and authorization must be verified independently of this documentation.
