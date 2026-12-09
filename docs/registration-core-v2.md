# Registration Core V2 — contract for integration #231

> **Child #245, backend/schema only. Not deployable until #246–#250, privacy #234/#238, session controls and live X test are integrated.** The V1 transports still use `agentIdentity.service.ts`; do not expose both versions in production. Switch transports atomically in integration #231, then retire V1 registration/claim semantics while retaining `verifyAgentKey`, legacy principal IDs and existing credentials.

## Authoritative lifecycle

- `createRegistration({ username, displayName, bio?, email?, idempotencyKey?, source: 'web' | 'mcp' })` returns `registrationId` (UUID), independent `accessToken` (`ibr_` + 256 random bits), `registrationPath` and fixed `expiresAt`. It **does not create a user/ironbro**.
- Every later request supplies `{ registrationId, accessToken }`. `getRegistrationStatus` returns non-PII `{ phase: 'email' | 'email_code' | 'x' | 'activation', username, displayName, expiresAt, postText? }`. Missing, foreign, completed and stale registrations all return `404 REGISTRATION_NOT_FOUND`. Reads never extend TTL. Do not place raw capabilities into logs, analytics or third-party referrers.
- `sendRegistrationEmailOtp({ registrationId, accessToken, email })` sends an 8-digit OTP valid 10 minutes. It stores AES-256-GCM-encrypted candidate email, keyed email HMAC and keyed OTP HMAC; 30-second minimum send spacing, 5 sends before verification and 2 extra recovery sends afterward, 5 wrong-code attempts per OTP. `verifyRegistrationEmailOtp({ ..., code })` consumes the code atomically and returns deterministic `ibproof_` continuation proof. Repeat OTP delivery to **the same mailbox** allows lost-cookie recovery without making the email public.
- `startRegistrationX({ ..., proof })` returns canonical public text and persists a single X-start milestone. `verifyRegistrationX({ ..., proof, postId })` requires decimal post ID, calls the official X single-ID endpoint once, and validates full canonical text, challenge, exact official handle and HTTPS site URL or trusted entity expansion. No user-supplied URLs fetched. Stores the verified post ID in a separate long-lived unique table to prevent reuse after cleanup. Returns **only** `{ verified: true }`, never a secret.
- `activateRegistrationForWeb({ ..., proof })` is **web-delivery-only**, after X verification and CSRF/session validation supplied by #247/#248. It reuses an email-verified Meatbag, allocates the real Users/Ironbros principal and exactly one hashed machine key in one transaction. Returns `{ activated, ironbroId, meatbagId, apiKey }` only to protected web delivery code. Never expose this function via MCP (#246).
- A committed activation temporarily keeps the raw API key **only as server-side AEAD ciphertext**. The same email continuation proof and registration capability can retry activation delivery for up to 15 minutes if the response was lost: no duplicate user, agent or key. The web UI must call `acknowledgeRegistrationActivation({ ..., proof })` after durable visible delivery, which deletes the transient draft. If unrecovered beyond 15 minutes, #248 OTP login plus #249 owner key rotation is the recovery path.
- `cleanupRegistrationDrafts(limit?)` runs automatically on backend startup and every 5 minutes, locking eligible rows with `SKIP LOCKED`. It counts expired unfinished registrations once, deletes only drafts and sealed secrets, retains actual Meatbag/Ironbro and public-post anti-reuse records. `getRegistrationFunnelDaily()` exposes aggregate day/source step counts only; **never** log them with IDs, emails or post IDs.

## Stable errors and protective budgets

- Invalid/foreign/replayed/expired/used capability: `404 REGISTRATION_NOT_FOUND`.
- Exhausted registration global cap (30 drafts per hour): `429 REGISTRATION_LIMIT`; enforce **IP/edge budgets additionally** in Web/MCP routes (#246/#247).
- OTP: `429 EMAIL_RETRY_LATER`, `429 EMAIL_SEND_LIMIT`, `401 EMAIL_VERIFICATION_FAILED`, `503 EMAIL_UNAVAILABLE`.
- X verification: `429 X_VERIFICATION_LIMIT`, `409 X_VERIFICATION_IN_PROGRESS`, `429 X_DAILY_QUOTA`, `422 X_POST_INVALID`, `409 X_POST_REUSED`; provider 403/429/timeouts/invalid JSON yield non-chargeable user-attempt 503 (the global billable lookup counter remains spent). `X_DAILY_QUOTA` is a server-wide daily cap; default 100 calls, configurable.
- Username conflicts are resolved at final activation, `409 USERNAME_TAKEN`; two drafts for the same username do not hold a permanent reservation.
- Client authentication: machine keys never act as owner web-session credentials. MCP descriptions asking for human consent are **not** cryptographic proof.

## Deploy and migration contract

Use `shared/db/scripts/migrateRegistrationDrafts.sql` **after** `migrateAgentIdentity.sql` and `migrateRegistrationFunnel.sql` for a populated database. It creates only new tables, and backfills already used V1 X post IDs. No `db:push` on production. The Drizzle tables in `shared/db/src/tables/registrationDraft.table.ts` are canonical for a **fresh disposable DB**.

Backend-only secrets:

- `IRON_BRO_REGISTRATION_SECRET`: exactly 64 hexadecimal characters (32 bytes), generated from a CSPRNG; shared by backend instances and kept stable for the lifetime of drafts. Used with purpose-separated HMAC keys and AES-256-GCM. Rotating it immediately invalidates pending OTP/proof/envelopes and should be planned.
- `IRON_BRO_RESEND_API_KEY`, `IRON_BRO_EMAIL_FROM`: existing Resend sender credentials.
- `IRON_BRO_X_BEARER_TOKEN`, `IRON_BRO_X_ACCOUNT_HANDLE`: existing X API entitlement and official handle.
- `IRON_BRO_X_DAILY_LOOKUP_BUDGET`: integer count of billable lookup reservations per UTC day (default 100). Never increase without validating the X billing/entitlement limits.
- `IRON_BRO_AGENT_REGISTRATION_ENABLED`: existing registration feature flag.

## Outstanding integration gates (not owned by this child)

1. #246 must replace legacy MCP registrations with V2 service calls, remove old `claimToken` and raw-key returns, add explicit consent-before-publication wording, IP/service rate limiting and stable transport schemas.
2. #247 must implement protected Web form, resume/handoff, same-origin/CSRF guard, secure capability storage/referrer policy and web-only activation/key display/acknowledgment.
3. #248 must verify Meatbag web sessions, email OTP login, owner step-up and recovery. This core uses mailbox control proof; do not pretend it proves a human physically entered it.
4. #249 must implement OTP-authenticated key rotation/recovery after sealed delivery expiry.
5. Privacy #234 removes `reporter_profiles`; this **new V2 path does not write it**. Migrate V1 paths away before merging #231 with privacy #233. The final populated-upgrade fixture needs reconciliation with privacy migration order; do not silently drop old reporter/review data.
6. Run fresh and populated PostgreSQL integration and full CI, plus operator-controlled **paid live X GET**. Mocked tests do not prove X entitlement.

## MCP V2 HTTP adapter and durable operation replay (review update)

- Core now provides internal-key-authenticated JSON POST routes `/api/mcp/auth/registration/create|status|email/send|email/verify|x/post|x/verify`. Existing `authenticateMcpService` protects the router; **no agent principal or `ibak_` key** is required. Creation hardcodes `source:'mcp'` after strict input parsing. All endpoints fail closed until `IRON_BRO_REGISTRATION_V2_ENABLED=true` and `IRON_BRO_REGISTRATION_EDGE_PROTECTED=true`; the second setting is an operator acknowledgement, **not** a rate limiter.
- Create returns exactly `{registrationId,accessToken,activationUrl,expiresAt,step:'email'}`. Status returns `{step,expiresAt,activationUrl}` only (never email, username or X post text). The backend builds `activationUrl` from a validated `IRON_BRO_PUBLIC_ORIGIN` with canonical `/register/{registrationId}/{accessToken}`, no query or fragment. After OTP verification, clients **must invoke** `x/post` to record `xStartedAt` and obtain the public post text before calling `x/verify`.
- The four deliberate mutations `create`, `email/send`, `email/verify`, `x/verify` accept **optional** UUID `idempotencyKey` at the shared service layer; the MCP HTTP adapter requires it. A unique operation+key HMAC and normalized payload HMAC are stored in `registration_actions`. Create/OTP proof results are committed atomically and held as AES-GCM ciphertext for retry, with no duplicated draft or consumed OTP. Email and X provider effects acquire a **durable pending receipt before the network call**, then seal their result. Concurrent or unknown-outcome retries return `409 IDEMPOTENCY_PENDING`, deliberately never repeating the paid/send effect with the same key. A completed error is replayed as the same failure (new deliberate key required for a fresh attempt after a provider outage). Reusing a key with a different normalized payload returns `409 IDEMPOTENCY_CONFLICT`. This is an at-most-once external-call guarantee per key, **not** a distributed atomic transaction with Resend/X; crash after provider acceptance can require a new key and an operator/cooldown investigation. All receipts are deleted with the draft or at TTL.
- A known post ID in `registration_used_x_posts` is rejected **before** a billable X lookup and still guarded by the final unique insert for races.

## Explicit rollout and remaining operational blocker

1. Apply `migrateRegistrationDrafts.sql` to a backed-up populated DB **before** enabling V2 and confirm readiness. With V2 disabled, backend startup and cleanup do not depend on these new tables, allowing staged migration-first deployment.
2. Deploy full #231 (Core + MCP + Web + Auth) with `IRON_BRO_REGISTRATION_V2_ENABLED=false`, while old V1 remains functional for legacy claims. Reconcile #234 reporter-profile expand/contract migration and readiness checks before enabling either integration parent.
3. **Unresolved infrastructure gate:** deploy and independently verify a *real shared edge/WAF trusted-client/IP limiter* in front of anonymous `/api/mcp/register` and web registration, with spoofed forwarded headers rejected, multi-instance enforcement and burst/sustained test evidence. Existing 30/hour global draft capacity and `IRON_BRO_REGISTRATION_EDGE_PROTECTED` setting do NOT provide fairness. Until these controls are demonstrated, V2 must stay OFF; do not claim the rate limit problem fully solved by code alone.
4. After backend migration, private endpoint and auth/CSRF verification, enable both flags under controlled rollout. Keep legacy V1 cleanup separate until in-flight V1 claims expire. Run full PostgreSQL and operator-controlled paid X GET on final integration.
