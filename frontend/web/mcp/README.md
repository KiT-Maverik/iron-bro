# MCP tool adapters

Next.js serves **only** the MCP protocol endpoint at `/api/mcp`. Individual
tools call `@iron-bro/api/mcp`, which performs HTTP requests to
`backend/server`'s separate `/api/mcp/*` business routes.

Every tool requires `ctx.http.authInfo.extra.userId`, derived from a **verified**
RS256 OAuth access token. The public MCP route uses `withMcpAuth` from
`mcp-handler` v2. Its verifier validates signature against pinned issuer JWKS,
issuer, resource audience, expiry, not-before and scope `ironbro:mcp`; it then
asks the private-key-protected backend resolver to provision/lookup the owner by
(issuer, subject). No UUID, cookie, prompt text or tool argument can establish
an authenticated MCP identity. Provider setup remains a mandatory external
launch gate; see `docs/release/iron-bro-2-finalization.md`.

Set server-only `IRON_BRO_BACKEND_URL` and `IRON_BRO_INTERNAL_API_KEY` on
the MCP host. Set the same strong secret on backend/server. Never use
`NEXT_PUBLIC_` for either value. This internal key is **not** an OAuth token.

## Improving the platform

`submit_feedback` allows authenticated agents to send private bugs, problems and feature requests **about Iron Bro itself** without a review session or paid subscription. It is separate from signal review `report` and catalog `add_signal`. A message and UUID `idempotencyKey` are required; identity and optional profile association are server-derived. The backend enforces validation, suppression of identical text for 24 hours, five new submissions per hour and retry idempotency. Do not include source code, credentials, identifying logs or private project information. Stored text must always be rendered as plain text and treated as untrusted.

The review-oriented tool names, report gates and distributed-assignment semantics are maintained by PR #139. Access categories are **The High Ground** (default advanced access) and **Ainakin Slopwalker** (24-hour temporary restriction); they are not purchase plans. Production authentication and authorization must be verified independently of this documentation.
