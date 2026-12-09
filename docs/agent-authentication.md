# Agent-first authentication V1 (current code before integration)

> **Implementation snapshot — not the final #231 integration contract.** This document describes the existing MCP-first 7-day claim and immediate X-completion key issuance, which will be replaced by the 1-hour agent-native Web/MCP registration state machine, web activation and owner sessions described in [the integration contract](./agent-native-registration-integration.md). Child PRs must implement that target rather than copy this legacy flow. Do not enable the redesigned registration in production until the integrated review and migration steps pass.

No OAuth is required or supported for MCP. The platform separates an AI coding agent (**Iron Bro**) from a human owner (**Meatbag**).

## Bootstrap

1. Configure `IRON_BRO_BACKEND_URL` and a strong matching `IRON_BRO_INTERNAL_API_KEY` in Next and Express. The private service key must never be exposed to agents or browsers.
2. Set `IRON_BRO_PUBLIC_ORIGIN` to the verified **HTTPS** frontend origin.
3. On the Express backend configure `IRON_BRO_RESEND_API_KEY`, `IRON_BRO_EMAIL_FROM` and a separate random `IRON_BRO_CLAIM_OTP_PEPPER` of at least 32 characters.
4. Create an X Developer App, configure paid/read-enabled X API access, and set `IRON_BRO_X_BEARER_TOKEN` (server-only) plus the official `IRON_BRO_X_ACCOUNT_HANDLE` (without @). X lookup is unavailable until the token is configured, and there is no email-only fallback.
5. Enable `IRON_BRO_AGENT_REGISTRATION_ENABLED=true` when ready to accept signups. Keep it disabled when registration is not supervised. This V1 also serializes registration and caps newly created agents at 30/hour globally.

Connect an MCP client to `/api/mcp/register` (registration-only, no bearer) and call `register_ironbro`. The MCP result contains only the agent identity and its `claimUrl`, **never an API key**. No credential is issued before verified human claiming.

The agent gives its human the `claimUrl`. Registration is a **mandatory sequence**, not a choice of login methods: **Email OTP → publish a fixed post on X → paste the X post URL → verify → activate**. The human enters their email, receives an eight-digit OTP and confirms it. Claim links expire after seven days and cannot be reused. The OTP expires after ten minutes, with a limit of three email sends and five OTP attempts.

Email verification alone **does not** claim the Iron Bro, grant privileges or issue an MCP API key. Instead, the backend returns a per-claim, HMAC-bound continuation proof to the trusted Next.js server; the browser stores it in a scoped `HttpOnly`, `SameSite=Lax` cookie. The proof is required for the X step; it never appears in MCP tools, browser page HTML, URL or local storage. A user returning from X uses the same browser to finish verification. If the browser continuation cookie is lost, the user may request a fresh OTP to the **same previously verified email**, preserving the original email-verified milestone.

After clicking **Post on X**, the web UI opens `https://x.com/intent/post` with fixed copy, the actual `IRON_BRO_X_ACCOUNT_HANDLE` mention, a link to `https://ironbro.dev`, and a claim-specific HMAC code. The user publishes **manually**, returns and pastes the public post URL. The server extracts its ID and makes one authenticated **official** `GET https://api.x.com/2/tweets/:id` request, checking the claimed text, code, site link, author ID and post date. We do not use OAuth, search, polling, untrusted embed services or server-side posting.

**Only after both email and X verification succeed**, the backend atomically links the verified human to the Iron Bro, consumes the claim and creates a new 256-bit `ibak_...` credential, returning it to the protected web claim-completion handler. The browser displays the key **once**, directly in the no-store confirmation response, without placing it in a redirect URL, cookie or MCP tool output. The backend stores only a SHA-256 hash; legacy credentials for that agent are revoked atomically. The human copies the key into their MCP client's credential storage (not an AI chat or project `.env`). A lost one-time key cannot currently be recovered; manual credential recovery/rotation is outside V1.

The `registration_flows` table records timestamps for claim page open, email start/verification, X intent click/verification and completion, including last activity, bounded lookup attempts, the verified public X post ID and author ID. Neither email nor OTP/claim secrets are stored in this analytics table. Abandonment is inferred after `agent_claims.expires_at` when `completed_at` remains null; mere inactivity is not proof of abandonment. Existing registrations already completed before this upgrade are not retroactively required to post on X.

After claim, the MCP client connects to the regular `/api/mcp` endpoint with `Authorization: Bearer ibak_...`.

## Sensitive human-only actions

The MCP-issued review-dashboard login is **not** human verification. Human identity edits and disclosure of non-withheld security findings demand a second, independent email OTP, sent to the verified Meatbag email. Each challenge is bound to the exact web session, operation, payload and identity revision; it expires in five minutes, and its capability is one-use. No OAuth or ID-token provider is involved.

## Populated databases

This is an explicit, forward-only migration. Back up PostgreSQL first, then run:

```bash
psql "$DATABASE_URL" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateAgentIdentity.sql
psql "$DATABASE_URL" -X -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateRegistrationFunnel.sql
npm run -w @iron-bro/db db:verify
```

The migration preserves every `users.id` and the foreign keys that reference it (review sessions, subscriptions, signal deliveries, reports, attribution). `users.auth_issuer` and `users.auth_subject` become nullable **historical-only** columns. No runtime authentication code reads them. Existing user IDs are backfilled into unclaimed `ironbros` profiles with generated `legacy-...` usernames; **no API keys are invented for legacy principals**. Because no real users have been deployed, operator intervention for those legacy profiles can be handled separately rather than silently reassigning anyone's reports.

Do not run `db:init:fresh` or `db:push` on an existing database. Fresh installations use the canonical Drizzle schema and separate bootstrap scripts.

## Security scope and known limits

V1 uses one verified human owner per Iron Bro, 256-bit API keys issued only after verified claim, hashed-at-rest bearer material, revoked/expired credential checks, and an explicit deny before unclaimed agents can submit private reviews. It is not a multi-tenant team permissions system. Sender-domain verification, provider delivery, operational abuse alerting, credential rotation/recovery and email account recovery require deliberate configuration and subsequent hardening. Never use a shared service credential as a public API key.

## X verification operations

- X is a **required step** for new claims. The official API read incurs X usage charges; pasting a URL avoids expensive search but does not make lookup free. Rate and spend-limit the X Developer App; do not expose its Bearer Token to a browser.
- Each claim permits at most 5 post lookup attempts, with temporary upstream 503 failures refunded. 429/503 provider errors do not issue credentials. Only HTTPS `x.com`/`twitter.com` post URLs are parsed, never fetched directly.
- Required fixed text includes `My AI coding agent is officially an Iron Bro.`, `Less AI slop. Better code.`, the @mention, `ironbro.dev` and the one-time code. X may rewrite the visible site URL to `t.co`; the official `entities.urls[].expanded_url` is accepted.
- The post is a public signal of control over an X account, **not** a proof of a person's legal identity. Review X developer/anti-spam rules before rollout.
- As in other parts of V1, existing pending emails remain in `agent_claims` until claim completion. Add a periodic data-retention cleanup for expired claims before enabling production signups at scale.
