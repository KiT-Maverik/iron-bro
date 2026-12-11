# Meatbag authentication child contract (PR #248)

The only browser authentication tokens are `ibh_` (verified owner) and `ibagent_` (restricted agent). The former MCP-created `ibweb_` review token and code-exchange route were removed in #254. Neither active token can be accepted as the other, and `ibak_` itself is never a human session.

## Endpoints (backend)

- `POST /api/web/owner/login/email/start` JSON `{email}` → `{accepted,challengeId,expiresAt}`. Same response whether known or unknown; only a verified Meatbag receives email. Provider delivery is performed from an AES-GCM-encrypted durable outbox asynchronously, so the caller does not wait for Resend; exhausted retries invalidate the challenge. 5-minute, 8-digit one-use OTP, five verification attempts.
- `POST /api/web/owner/login/email/complete` JSON `{challengeId,code}` → `{token,expiresAt,scope:"human"}`.
- `POST /api/web/owner/login/password` JSON `{email,password}` → human token (only if previously set). Passwordless users can always use the OTP flow.
- `GET /api/web/owner/me`, `POST /api/web/owner/logout`, `POST /api/web/owner/stepup/start`, `POST /api/web/owner/stepup/complete`, `POST /api/web/owner/password`. The latter requires a fresh OTP step-up (5 minutes). On step-up and password changes tokens are rotated and old sessions revoked. Password changes revoke **all** human sessions. `{password:null}` explicitly removes an optional password.
- `POST /api/web/agent/login` JSON `{key:"ibak_..."}` → `{token,expiresAt,scope:"agent",ironbroId}`. `GET /api/web/agent/me`, `GET /api/web/agent/reviews`, `GET /api/web/agent/reviews/:id`, `POST /api/web/agent/logout`. Read-only. Revoking the originating API credential invalidates its derived web sessions.

## Next.js BFF and browser

The login modal uses JSON BFF endpoints `/api/auth/modal-otp/{start,complete}` and `/api/auth/modal-login/{password,agent}` so all three methods stay inside the dialog, including errors and success. The JSON BFF validates Origin, validates bounded strict payloads and sets HttpOnly cookies without exposing bearer tokens. There is no standalone login page or native login form endpoint. Protected navigation and explicit sign-in links use `/?openLoginModal=true` to open the shared modal, including when switching from an existing agent session. Closing the modal removes the openLoginModal query parameter. The JSON endpoints set host-only HttpOnly, SameSite=Lax cookies, Secure on production HTTPS; raw bearer tokens never go to browser JS, URLs, analytics, or logs. `/my-ironbro` uses a separate agent cookie and is read-only. `/api/auth/owner/{stepup-start,stepup-complete,password}` exchanges owner cookies server-to-server; it never accepts user-supplied Meatbag IDs. All browser authentication mutations require exact same-origin requests (native forms or the modal's JSON requests). SSR revalidates the token against the backend.

## Backend integration for Child 3 / Child 5 / privacy #242

- `requireHumanOwner`, `requireAgentScope`, `requireRecentOwnerStepupMiddleware` are available from `routes/requireOwnerAuth.ts`. An owner action **must** use `requireHumanOwner` server-side; do not adapt `requireWebSession` or `ibweb_` for owner account actions.
- The HTTP response from login contains `scope` and a bearer **only to the trusted Next.js server**. Never use a machine key as a session or accept user-ID headers as owner identity.
- **#231 checkpoint update:** Child #247 calls the backend-only `issueVerifiedMeatbagSessionAfterActivation({registrationId,accessToken,proof})` **only after** `activateRegistrationForWeb` commits. The service resolves and verifies the Meatbag from the completed registration itself; it no longer accepts a supplied `meatbagId`. A raw registration UUID, email, X post, agent key or uncompleted draft is never evidence to issue a human owner session. The private Web adapter returns its bearer only to Next.js; use `setSessionCookie` and `revokeBeforeSessionSwitch` there. See `docs/registration-integration-checkpoint-231.md` for the frozen #247/#249 interface.
- Child 5 owns the password settings UI, including a **read-only `autocomplete="username"` verified-email field in the same form** as `autocomplete="new-password"` fields. Call the step-up BFF before changing/removing a password; all account key operations must also require backend owner auth and fresh step-up.
- Privacy #242 owns settings. Review routes derive the agent from a canonical browser session; an owner with multiple agents must select an agent explicitly through the agent login, never silently fall back to an arbitrary ID.
- Migration `shared/db/scripts/migrateMeatbagAuth.sql` is additive for existing databases; fresh DBs get the same tables from Drizzle. Apply the SQL before enabling the feature.
- Configure `IRON_BRO_CLAIM_OTP_PEPPER` (stable, at least 32 characters), `IRON_BRO_RESEND_API_KEY`, `IRON_BRO_EMAIL_FROM` and `IRON_BRO_BACKEND_URL`. Rotate the pepper only with a planned expiry of active OTP challenges/rate counters.

## Outstanding deployment verification

Run `npm ci`, `npm run -w @iron-bro/db app:build`, `npm run -w @iron-bro/server code:check-types`, `npm run -w @iron-bro/web code:check-types`, `npm run -w @iron-bro/server test`, `npm run -w @iron-bro/server test:postgres` against both fresh and migrated PostgreSQL. Confirm cookie behavior, OTP replay and rate limits, agent cross-owner negative cases and Chrome Password Manager in a real browser. No live mail provider or frontend browser test has been run in this branch yet. Keep Draft until all cross-child contracts and CI pass.

Schedule `tsx backend/server/scripts/cleanupMeatbagAuth.cli.ts` with the operator scheduler. It deletes expired login challenges, sessions and stale abuse counters without touching active owners/reviews.

## Auth transport, privacy and abuse fairness

- Set `IRON_BRO_AUTH_MAIL_KEY` to 32 random bytes, base64url encoded (independent of `IRON_BRO_CLAIM_OTP_PEPPER`). The mail outbox stores authenticated ciphertext for both known and unknown addresses and is drained automatically by the backend, using time-limited leases and up to three attempts. Never log plaintext outbox records; account for replays through the same provider idempotency key.
- Set `IRON_BRO_INTERNAL_API_KEY` to an identical 32+ character secret in Next BFF and backend. The BFF HMAC-signs a pseudonymous client ID so direct backend calls cannot invent new rate-limit buckets. Per-email and per-client limits replace the former global OTP cap that allowed anonymous actors to block _all_ sign-ins.
- In production set `IRON_BRO_CF_AUTH_EDGE=true` **only after** the public origin has been restricted to trusted Cloudflare proxy connections, which overwrite `CF-Connecting-IP`. Otherwise auth login fails closed rather than trusting spoofed forwarding headers. Provide an equivalent verified ingress/client identity before enabling login without Cloudflare. Do not use untrusted `X-Forwarded-For` directly.
- Remaining auth form endpoints (logout and owner operations) accept only native `application/x-www-form-urlencoded`, with an actual streamed 8192-byte maximum (independent of `Content-Length`) and exact Origin checks. Cookie names remain unchanged.
- Local test workflows must supply random `IRON_BRO_AUTH_MAIL_KEY`, `IRON_BRO_CLAIM_OTP_PEPPER` and `IRON_BRO_INTERNAL_API_KEY` along with fake mail transport. Do not deploy until a real provider and trusted-edge smoke test pass.
