# Registration login modal and navigation session: PR #251

This follow-up is independent of siblings #247, #248, #249 and targets the
registration integration branch #231. The browser suite uses a **mock #248
backend**: it proves #251's dialog, HTTP request, cookie and SSR UI behavior,
not the real sibling backend's OTP issuance, mail delivery or persisted sessions.

## Browser acceptance

The [Playwright fixture](../frontend/web/e2e/modalOtp.spec.mjs) starts the real
Next application and a local in-memory auth-backend substitute. It verifies the
full OTP path without navigating to `/login`, invalid/expired code recovery,
one-session cookie, refresh to authenticated Donate/account navigation, resend
cooldown, double-click protection, busy Escape protection, focus trap/restore,
mobile dialog bounds and announcements. The mock never stores a real OTP or
credential. It rejects unsigned or invalid HMAC attestations for both OTP
endpoints, mirroring the merged #248 trusted-client requirement. No browser test must assume that an `ibak_` key is a human token.

CI runs the separate `modal-otp-browser.yml` workflow on this child's changes.
For local reproducibility from the repository root:

```sh
npm ci
npm run app:build:dependencies
npm install --no-save --package-lock=false --ignore-scripts @playwright/test@1.58.0
npx playwright install chromium
npx playwright test --config frontend/web/e2e/playwright.config.mjs
```

The Next JSON BFF tests use real `NextRequest`/`NextResponse` objects (not
only DTO helper tests); they assert Origin/Fetch-Metadata rejection, actual
streamed byte limit, HttpOnly/Secure/SameSite/no-store cookies, no token in JSON
and no owner cookie when revocation fails. They are discovered by the
repository's `npm test` runner.

## Navigation latency and security

- Request budget: `NAVIGATION_AUTH_TIMEOUT_MS = 1100` ms **per** protected
  backend `/me` request. When both cookies exist, requests start concurrently.
  The slow/unavailable overall path should therefore terminate in ~1.1 seconds,
  not 3–6 seconds. A valid owner outranks a valid limited agent, even if slower.
- A cookie is never evidence of identity. The server checks the owner or agent
  token with the correct protected endpoint and validates its response type;
  stale, forged, expired, revoked or 503 responses render as anonymous (or
  valid limited agent when the owner cannot be authenticated).
- React `cache()` memoizes within a single render only. Requests use
  `cache: 'no-store'`; no global token/identity cache or static user HTML.
- Slow but otherwise valid human sessions beyond 1.1 seconds will temporarily
  be displayed as **guest**, never as an unauthorized owner. Existing
  navigation revalidation on tab focus/visibility and periodic refresh can
  recover when the auth service becomes responsive. This is an availability
  tradeoff, not a session revocation. Route-level authorization must continue
  to be enforced by #248 independently of the header.
- The unit suite measures end-to-end `resolveNavigationIdentity` latency
  with delayed valid sessions, independent 503 responses and concurrent
  owner/agent combinations, plus transport AbortSignal behavior.

**Deployment gate:** 1.1 seconds is a starting acceptance threshold, not a
measured production p99. Before rollout, observe deployed authenticated
`/api/web/owner/me` and `/api/web/agent/me` p95/p99 across regions, with
jitter and backend outages. Recalibrate the timeout using those measurements
while preserving the concurrent bound, fail-closed behavior and response-time
test. Header guest fallback may degrade availability but cannot grant owner
privileges.

After #248 merged into parent #231, this child was merged forward from
the **current parent HEAD**. The modal OTP route now imports #248's canonical
server-only `authBackend`, `authClientHeaders(request)`, `OWNER_COOKIE` and
`AGENT_COOKIE`. Login start and completion send signed trusted-client HMAC
proofs; the temporary duplicate backend adapter was deleted. Session switching
reuses #248's canonical `revokeBeforeSessionSwitch` and best-effort revokes
the new session on _any_ old-token revocation failure.

Before #231 release, run **real** end-to-end credential issuance, session
revocation, Cloudflare trusted-edge and browser checks against the integrated
auth backend. That live provider and external edge E2E is **not** claimed by
this child's mock-backed browser suite.
