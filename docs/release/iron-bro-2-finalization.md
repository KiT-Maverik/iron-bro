# Iron Bro 2.0 finalization: production-readiness record

Status: **IN PROGRESS — NOT APPROVED FOR PUBLIC LAUNCH**. Parent [#132](https://github.com/KiT-Maverik/iron-bro/pull/132); finalization Draft [#154](https://github.com/KiT-Maverik/iron-bro/pull/154). The child targets only `integration/iron-bro-2-professional-network`.

This document is an evidence ledger and operator checklist, **not** a certificate of compliance or permission to deploy. Automated test PASS means the fixture/environment tested, not that a public identity provider, legal notice, browser UX or staging environment was reviewed. Keep #132 Draft and do not deploy production until mandatory external gates have genuine approvals.

## Active private MCP surface and legacy inventory

The public MCP transport is `/api/mcp` (GET/POST). It is **not** the Express business API. Only the Next.js MCP host validates provider-issued bearer access tokens, extracts the authenticated issuer+subject, and resolves the durable UUID through private `POST /api/mcp/auth/resolve` using the internal service key. Express business routes validate the internal key AND the MCP-forwarded UUID. This header is never public authentication. Public `/api/visitor/signals` remains unaffected.

The live registered MCP tool allowlist has **23** members:

```text
submit_feedback get_sets get_thresholds set_thresholds
get_review_profiles save_review_profile start_review next_batch
get_current_review_session get_pending_signals close_review get_review_session
get_private_sets save_private_set delete_private_set
create_review_ci_token revoke_review_ci_token create_web_login_code
report get_reporter_profile create_reporter_profile
propose_signal_publication add_signal
```

Registered private business HTTP routes are defined by `shared/api/mcp/routes.ts` and mounted under `backend/server/routes/mcp/index.ts`; the private account resolver is the only additional private route without a user UUID header. Tests assert the public tool registration matches the canonical allowlist and retired issuance/completion paths return 404.

| Symbol or surface                                                                                                                                              | Runtime registration / dependencies                                                                     | Decision                                       | Evidence / next action                                                                                                                                                                         |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `frontend/web/app/api/mcp/route.ts`, MCP registration barrel                                                                                                   | Registered live, 23 current tools                                                                       | **Retain, authenticated**                      | `frontend/web/mcp/registeredTools.test.ts`, `transportAuth.test.ts`                                                                                                                            |
| `backend/server/routes/mcp/index.ts`, `shared/api/mcp/routes.ts`                                                                                               | Registered private business endpoints                                                                   | **Retain, authenticated**                      | `backend/server/routes/mcp/retiredRoutes.test.ts`; internal key + verified UUID                                                                                                                |
| `backend/server/services/mcp/mcp.service.ts` `saveReport`, `proposeSignal`                                                                                     | Active report/proposal callers                                                                          | **Retain**                                     | Existing report and proposal integration                                                                                                                                                       |
| Historical issuance exports (`deliverFreeSignals`, `deliverPremiumSignals`, `deliverReviewSignals`, `deliverSampledSignals`, `deliverSignals`, `issueSignals`) | Removed from production `mcp.service.ts`; historical assertions import `legacyIssuance.test.ts` instead | **PRODUCTION REMOVED; TEST MIGRATION PENDING** | `retiredRoutes.test.ts` blocks reintroduction; isolated historical regression fixture is excluded from production TypeScript builds; convert remaining old tests to v2 and then delete fixture |
| `shared/contracts/mcp/getSignals*`, `getSampledSignals`, obsolete `reviewSessions` variants                                                                    | Historic contracts/test fixtures; not registered tools                                                  | **PENDING CONTRACT AUDIT**                     | Transitive caller review before deleting obsolete exports; no blanket deletion                                                                                                                 |
| `signal_deliveries.is_premium`, `review_sessions.created_tier`, `subscriptions`, legacy report/serving counters                                                | Historical owner data and statistics                                                                    | **RETAIN READ-COMPATIBLE**                     | No destructive migration, no new purchase-based admission; verify dependent reads before optional future archival                                                                              |
| `backend/server/services/mcp/sampleSignals.ts` and related selection/stat helpers                                                                              | Historic tests and potentially current selection reuse                                                  | **RETAIN UNTIL AUDIT**                         | Check transitive imports and preserve equivalent v2 tests                                                                                                                                      |
| `/api/visitor/signals`, public sets and books                                                                                                                  | Public read-only catalog                                                                                | **RETAIN**                                     | Existing visitor contract tests and SEO smoke                                                                                                                                                  |
| `get_sets`                                                                                                                                                     | Registered read-only MCP discovery                                                                      | **RETAIN**                                     | Tool registry and transport tests                                                                                                                                                              |

**Safety stop:** Runtime `mcp.service.ts` no longer exports historical delivery functions, but legacy test compatibility code and obsolete exported schemas still require v2 migration/audit. Do not mark section A complete while `PENDING CONTRACT AUDIT` or test-only compatibility code remains.

## MCP OAuth deployment contract

The MCP resource server uses `mcp-handler` v2 `withMcpAuth(required=true)` and publishes `/.well-known/oauth-protected-resource` for OAuth clients. The verifier uses Node crypto RS256 JWT signature verification against the pinned provider's JWKS, strict `alg`, `kid`, `iss`, `aud`, `iat`, `nbf`, `exp`, an at-most-one-hour token lifetime, and an exact `ironbro:mcp` scope. No dev bypass, unsigned claim, arbitrary header, cookie or agent-selected `userId` is trusted. JWKS rotates with a bounded cache and refresh on unknown key ID. The backend upserts the immutable (issuer, subject) mapping on its unique index: first-time accounts have neither subscriptions nor contribution restrictions and therefore start in **The High Ground**.

Set these **server-only** values (real values in the secret manager, not in Git or public build output):

| Component              | Configuration                                                                                                                                                                                     | Missing / mismatch behavior                                    |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Next MCP               | `IRON_BRO_MCP_OIDC_ISSUER` HTTPS, `IRON_BRO_MCP_OIDC_AUDIENCE` resource, `IRON_BRO_MCP_OIDC_JWKS_URI` HTTPS                                                                                       | 503 for missing configuration; unverifiable bearer rejected    |
| Next MCP → Express     | `IRON_BRO_BACKEND_URL`, `IRON_BRO_INTERNAL_API_KEY` strong shared secret                                                                                                                          | No provisioning/tool API access; fail closed                   |
| Express identity       | Same `IRON_BRO_MCP_OIDC_ISSUER` and `IRON_BRO_INTERNAL_API_KEY`                                                                                                                                   | Private resolver refuses unknown issuer or missing service key |
| Human owner step-up    | `IRON_BRO_WEB_STEPUP_KEY`, `IRON_BRO_STEPUP_CHALLENGE_KEY`, `IRON_BRO_STEPUP_OIDC_ISSUER`, `IRON_BRO_STEPUP_OIDC_CLIENT_ID`, `IRON_BRO_STEPUP_OIDC_JWKS_URI`, optional confidential client secret | Human security/identity proof unavailable, never bypass        |
| Security grant signing | `IRON_BRO_SECURITY_JWT_ACTIVE_KID`, `IRON_BRO_SECURITY_JWT_KEYS`                                                                                                                                  | No protected-result authorization without configured key ring  |
| Web/CI                 | Site HTTPS origin, CI result token signing/rotation as documented in existing service configuration                                                                                               | No public exposure of review/CI secrets                        |
| PostgreSQL             | `DATABASE_URL`, migrations, trigger installation and `db:verify`                                                                                                                                  | Refuse backend startup on partial schema                       |

**Token revocation limitation (launch gate):** JWT signature and expiry validation does not itself provide _immediate_ remote access-token revocation. The current verifier accepts otherwise-valid access JWTs until expiry (maximum issued lifetime 3600 seconds). **BLOCKED — Owner/security:** choose a provider with acceptable token-lifetime/revocation policy or implement and test mandatory authoritative introspection and revocation semantics prior to launch. Document the selected issuer's RFC 8414 and client metadata registration; validate OAuth authorization-code with PKCE, resource binding, required scope and registered client policies in real staging. The scope value `ironbro:mcp` must be granted by the actual provider.

For independent human step-up, the authorized account's stored issuer+subject must correspond to the separately verified OIDC ID token. Use one approved issuer or explicitly design and independently review identity linking; **never** silently merge identities by email or display name. Do not log token values, subject, internal key, JWT claims, profile payload, or errors containing raw rejected input. Use HTTPS to the public MCP endpoint and TLS/private networking to the internal API.

**Secret handling:** assign secret owners, provision through a managed secret store; keep active and previous verification keys during documented one-hour grant-key rotation, then revoke old keys after expiry. Rotate internal API key jointly across Next/Express with a coordinated outage-safe cutover; do not expose it through any `NEXT_PUBLIC_*` variable. Test connectivity using only a status code / opaque request ID, never `echo` environment variables or log Authorization headers.

## Automated acceptance and commands

Run commands only on disposable local/staging infrastructure; never target a production database:

```bash
npm ci --no-audit --no-fund
npm run app:build:dependencies
npm run code:check-types
npm run code:lint
npm test
npm run -w @iron-bro/server app:build
npm run -w @iron-bro/web app:build

# A disposable PostgreSQL 16 test DB, not production:
npm run -w @iron-bro/db db:push -- --force
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f shared/db/scripts/installSignalIndexAllocation.sql
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f shared/db/scripts/installReporterAttributionPrivacy.sql
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f shared/db/scripts/installReviewAssignmentGuards.sql
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f shared/db/scripts/verifyDatabaseReady.sql
npm run -w @iron-bro/db db:verify
npm run -w @iron-bro/server test:postgres
```

`frontend/web/mcp/oidcAuth.test.ts` uses generated RSA fixture keys; `transportAuth.test.ts` covers signed bearer credentials with `tools/list` and `tools/call` against a mock private API. `scripts/ci/mcp-transport.postgres.integration.ts` now exercises the full signed OAuth → MCP JSON-RPC → in-process real Express private routes → disposable PostgreSQL chain, including owner isolation, report and recovery; test success must be verified on the final CI HEAD. The private account resolver also has a dedicated PostgreSQL integration test. **None of these tests substitutes for a live issuer, real OAuth login/refresh, staging browser step-up, or staging DB test.** Inspect CI logs for failures and actual evidence on the exact final HEAD; do not infer success from source code alone.

Pre-v2 **populated** upgrade scripts under `scripts/ci/test-*-upgrade.sh` were originally gated to individual children; expand finalization CI to execute relevant upgrades against their correct source fixtures in disposable DBs before closing this gate. Preserve subscriptions, historic reports, statistics, permissions, profile links and old delivery rows. Never run `db:reset` or `db init fresh` on existing user data; take an encrypted backup, record the schema version and test restore before a forward-only migration. Roll back application traffic to compatible code; when migration is not safely reversible, **restore a verified snapshot**, don't drop tables to approximate a rollback.

## Product and distributed-review acceptance matrix

| Parent #132 invariant                                                                                        | Automated / manual evidence                                                                                            | Status                                                           |
| ------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| 23 v2 MCP tools only, no legacy private HTTP issuance                                                        | Registered tool test and retired route negative tests                                                                  | Automated validation pending final CI                            |
| Verified human/agent account, stable multi-user provisioning                                                 | Crypto auth tests, real MCP transport, PostgreSQL identity resolver tests                                              | Code added; provider staging **BLOCKED**                         |
| One active session, frozen selection and exact gated issuance                                                | `reviewProtocol.postgres.integration.ts`, `reviewAssignments.test.ts`, `frozenReviewSelection.postgres.integration.ts` | Existing tests; final integration evidence pending               |
| 10 assignment zero initial delivery; 192/3, 64/20, resume from new chat; original request IDs, no duplicates | Protocol/partition/assignment suites; staging chat smoke needed                                                        | Automated gaps to audit; external chat **PENDING**               |
| Ordinary withheld warning, second distinct intent, replay, protected security result exception               | `reviewLifecycle.postgres.integration.ts`, `securityReportGuard.postgres.integration.ts`                               | Existing tests, boundary coverage needs final audit              |
| Fresh OIDC owner reauth (state/nonce/S256 PKCE/auth_time) and one-hour signed security grant                 | Step-up backend and browser flow tests, manual provider smoke                                                          | External OIDC/UX **BLOCKED**                                     |
| Pseudonymous by default, minimized reports, safe statistics and consent                                      | Contracts, policy/route tests, manual copy/privacy review                                                              | Technical re-audit **PENDING**                                   |
| No surprise paywall; optional Donate; 10-agent flagship on Home, Use Cases, agent prompt                     | Content/SEO tests plus owner visual checks                                                                             | Automated copy audit and manual sign-off **PENDING**             |
| Fresh and populated PostgreSQL upgrade, no historic data wipe                                                | Ephemeral schema verification and per-upgrade scripts                                                                  | Fresh covered in CI; comprehensive populated upgrade **PENDING** |
| Production builds, CI quality and scoped security integration                                                | Full-quality child PR CI + Signal DB Integration                                                                       | **PENDING** final HEAD green run                                 |

### Manual responsive / consent test sheet — owner sign-off required

On _real staging_ using no customer data, record browser, version, viewport, build commit, dated screenshots/video in **access-controlled evidence**, tester and pass/fail per route. Suggested matrix: 320px and 375px narrow mobile, 768px tablet, 1024px laptop, 1440px desktop, keyboard-only plus at least one screen reader. Check Home hero and flagship 10-agent journey, Use Cases category grouping, QA/About, optional Donate, prompt copy controls, review history and restrictions, private sets, profile opt-in/out, fresh reauth modal, consent warning, owner-only CI token creation/revocation, expired-token/error/retry/loading/empty states. Verify no horizontal overflow, clipped commands, tiny touch targets, focus traps, inaccessible dialogs or misleading privacy/entitlement copy. WCAG 2.2 AA automated scans are **not** manual approvals; check keyboard tab order, focus restoration, dialog labels, contrast and textual alternatives. Do not place JWTs, grant tokens, profile PII or private findings in screenshot evidence.

### Staging smoke and rollback procedure

1. **STOP unless** legal/privacy copy and notice/consent ownership, provider metadata/credentials, OAuth redirect URIs and secrets, migration backup/restore, target domain/origin, approved staged deployment and rollback owner are recorded.
2. Create a disposable staging account via real OAuth, check two different subjects are isolated, reconnect new chat, request `tools/list`, begin a sequential and distributed review with known test signals, confirm report gating and read-only recovery. Validate revoked/expired/wrong-scope credentials, no account-existence oracle, no duplicate statistics.
3. Exercise protected result with independent human OIDC step-up, wrong-owner/request/signal JWT, ordinary withheld warning and distinct consent, owner-only page reads, CI token expiry and revocation. Inspect safe logs, HTTP cache headers, redirect/referrer behavior and metrics; do not capture secret values.
4. Rehearse forward migration on restored populated fixtures, verify record counts/constraints before and after, run `db:verify`, public visitor/SEO smoke and responsive consent check. Confirm performance/no unexpected request storms under 10-agent load.
5. If auth, privacy, DB parity or consent invariant fails: **disable public MCP traffic / roll back traffic**, preserve forensic opaque correlation IDs, revoke affected credentials, restore tested DB snapshot only if backward-incompatible migration demands it. Never reinitialize populated DB; investigate before retry.

## Mandatory human/external gates

| Gate                                                                               | Owner                                      | Status      | Required action and STOP condition                                                                                                                                                  |
| ---------------------------------------------------------------------------------- | ------------------------------------------ | ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Privacy Policy + Terms for actual jurisdiction and controller                      | Project owner + qualified legal reviewer   | **BLOCKED** | Supply and approve binding copy, lawful basis, retention, export/deletion, support contact and truthful pseudonymity/consent language; do not invent or publish unsigned legal text |
| Provider choice, OAuth registration, JWKS/issuer/audience/scope, revocation policy | Project owner + identity/security engineer | **BLOCKED** | Configure approved real issuer and client; verify live staging auth, rotation, revoked tokens, user/account linking                                                                 |
| Human-step-up OIDC client and browser consent                                      | Project owner + identity/security engineer | **BLOCKED** | Register verified redirects, state/nonce/PKCE and step-up client, test exact owner/session/result binding                                                                           |
| Staging deploy, populated DB rehearsal, secret/rollback ownership                  | Project owner + operator                   | **BLOCKED** | Record environment URL, log-safe evidence, backup test, migration proof and rollback drill                                                                                          |
| Responsive/accessibility/visual approval                                           | Project owner + QA/accessibility reviewer  | **PENDING** | Complete and sign off the viewport/keyboard/screen reader matrix above                                                                                                              |
| Final parent #132 independent integration review                                   | Independent reviewer                       | **PENDING** | Verify each unresolved criterion on combined parent HEAD and full CI; no production deploy on merge alone                                                                           |

**Release STOP conditions:** any unresolved P0 security flaw, reachable legacy issuance bypass, unproven data upgrade, red CI, missing legal-approved privacy/terms, unverified real OAuth/staging, failed owner step-up, or unapproved UX/accessibility. Technical PR merge readiness and public launch readiness are separate decisions.
