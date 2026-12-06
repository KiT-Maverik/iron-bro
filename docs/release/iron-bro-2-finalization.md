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

| Symbol or surface                                                                                                                                              | Runtime registration / dependencies                                                                     | Decision                                       | Evidence / next action                                                                                                                                                                                                        |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `frontend/web/app/api/mcp/route.ts`, MCP registration barrel                                                                                                   | Registered live, 23 current tools                                                                       | **Retain, authenticated**                      | `frontend/web/mcp/registeredTools.test.ts`, `transportAuth.test.ts`                                                                                                                                                           |
| `backend/server/routes/mcp/index.ts`, `shared/api/mcp/routes.ts`                                                                                               | Registered private business endpoints                                                                   | **Retain, authenticated**                      | `backend/server/routes/mcp/retiredRoutes.test.ts`; internal key + verified UUID                                                                                                                                               |
| `backend/server/services/mcp/mcp.service.ts` `saveReport`, `proposeSignal`                                                                                     | Active report/proposal callers                                                                          | **Retain**                                     | Existing report and proposal integration                                                                                                                                                                                      |
| Historical issuance exports (`deliverFreeSignals`, `deliverPremiumSignals`, `deliverReviewSignals`, `deliverSampledSignals`, `deliverSignals`, `issueSignals`) | Removed from production `mcp.service.ts`; historical assertions import `legacyIssuance.test.ts` instead | **PRODUCTION REMOVED; TEST MIGRATION PENDING** | `retiredRoutes.test.ts` blocks reintroduction; isolated historical regression fixture is excluded from production TypeScript builds; convert remaining old tests to v2 and then delete fixture                                |
| `shared/contracts/mcp/getSignals*`, `getSampledSignals`, obsolete `reviewSessions` variants                                                                    | Historic contracts/test fixtures; not registered tools                                                  | **PUBLIC BARRELS ISOLATED; FIXTURE DEBT OPEN** | Legacy schemas removed from `@iron-bro/contracts`, `/mcp` and `/api` barrels; narrow `@iron-bro/contracts/testing/legacy` compatibility only; CI static/runtime guards forbid public re-export and production adapter imports |
| `signal_deliveries.is_premium`, `review_sessions.created_tier`, `subscriptions`, legacy report/serving counters                                                | Historical owner data and statistics                                                                    | **RETAIN READ-COMPATIBLE**                     | No destructive migration, no new purchase-based admission; verify dependent reads before optional future archival                                                                                                             |
| `backend/server/services/mcp/sampleSignals.ts` and related selection/stat helpers                                                                              | Historic tests and potentially current selection reuse                                                  | **RETAIN UNTIL AUDIT**                         | Check transitive imports and preserve equivalent v2 tests                                                                                                                                                                     |
| `/api/visitor/signals`, public sets and books                                                                                                                  | Public read-only catalog                                                                                | **RETAIN**                                     | Existing visitor contract tests and SEO smoke                                                                                                                                                                                 |
| `get_sets`                                                                                                                                                     | Registered read-only MCP discovery                                                                      | **RETAIN**                                     | Tool registry and transport tests                                                                                                                                                                                             |

**Safety stop:** Runtime `mcp.service.ts` has no historical issuance functions, and public MCP/API package barrels expose only v2 review-first contracts. A **deliberate, narrow historical-test exception** remains: `backend/server/services/mcp/legacyIssuance.test.ts` (625 lines) can still emulate pre-v2 delivery but cannot enter production TypeScript builds or any runtime route/tool. Legacy Zod contracts remain importable only through the explicit `@iron-bro/contracts/testing/legacy` subpath; `retiredRoutes.test.ts` fails when a public barrel re-exports them or production sources import the testing adapter. **Do not count the full removal/migration of the legacy regression fixture as DONE.**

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

### Transitive legacy caller inventory and bounded exceptions

The old `GetSignals*`, `GetReviewSignals*`, `GetSampledSignals*` and `CompleteReviewSession*` contracts are **not** publicly re-exported by `@iron-bro/contracts`, `@iron-bro/contracts/mcp`, or `@iron-bro/contracts/api`; the registered tool barrel and authenticated private HTTP routes are exclusively v2. The old `shared/contracts/mcp/getSignals*.ts` and old declarations in `reviewSessions.ts` are retained as **internal test compatibility dependencies** for `shared/contracts/testing/legacy.ts`. The package explicitly marks this subpath `/testing/legacy`, not a supported MCP tool API; a permanent negative test checks each public JS barrel and production imports.

Only these previously existing historic PostgreSQL suites are permitted to import `legacyIssuance.test.ts` (never runtime modules):

- `mcp/reviewSessions.postgres.integration.ts`: previous Free/Premium issuance race, replay, public/unlisted history, subscription-era compatibility, and historical response schemas. New v2 `reviewProtocol`, `frozenReviewSelection`, `distributed192` suites independently cover current first-write, report gate, frozen selection and concurrency behavior.
- `mcp/thresholdSelection.postgres.integration.ts`: historical subscription/threshold selection, filtering, sampling and percentage counter behavior; this is **not** authorization for paid issuance in v2.
- `mcp/reviewLifecycle.postgres.integration.ts`: old delivery rows alongside the current two-intent withheld warning, completed-report and early-close semantics.
- `mcp/apiContracts.postgres.integration.ts`: old persisted review serialization and public web/API projections.
- `reporterProfile/reporterProfile.postgres.integration.ts`: reporter attribution and redaction before/after deletion of historical delivery records.

Migration strategy: move each assertion to `start_review`/`next_batch`/`report` or a data-only seeded historical row fixture, preserving score/reporter/privacy checks, and then delete `legacyIssuance.test.ts`, the `testing/legacy` package subpath and obsolete private schema modules. The current adapter has **zero MCP or HTTP registration**; this documented compatibility is a non-launch runtime risk but still open technical debt for acceptance A.

### Joined security / consent evidence boundaries

| Boundary                                     | Executed fixture                                                                                                 | Proof or remaining limitation                                                                                                                              |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| OAuth signature to authenticated MCP account | `mcp-transport.postgres.integration.ts` (RSA issuer, JWKS, Next MCP JSON-RPC, typed HTTP client, Express, PG)    | Real signed bearer, two accounts, no-credential and wrong-scope failures; live issuer remains BLOCKED                                                      |
| Ordinary withheld report & repeated intent   | Same full transport/PG test                                                                                      | `WITHHELD_WARNING` preserves the withheld facet and skips restriction; other disclosed checks may persist; same key replays, new intent confirms           |
| Protected result classified by server        | Same full transport/PG test                                                                                      | A consented human-identity SEC report without grant remains `served`, with `SECURITY_REPORTING_BLOCKED`; no fallback auto-withhold                         |
| Independent OIDC step-up and scoped grant    | Real Express private web session + challenge + RS256 human ID-token fixture + `/api/web/security/authorizations` | Unauthenticated/MCP-only bearer, wrong scope and wrong subject rejected; one-hour signed JWT returned for exact pending signal                             |
| Return of grant to original MCP report       | Actual `tools/call report` over verified MCP transport to real Express/PG                                        | Foreign owner and wrong request/signal/user JWT cannot write; valid human-scoped token completes only original record                                      |
| Browser authorization-code flow              | `frontend/web/app/api/reviews/step-up/start` and `callback` independent tests, plus backend E2E above            | **NOT a single joined real-browser PKCE/state/cookie E2E**; live OIDC, HTTPS staging and manual consent UX still BLOCKED                                   |

This matrix is fixture evidence, **not** evidence of real provider revocation, legal approval, staging quality or complete browser callback integration. Do not mark C/G fully done without independent combined-boundary review and the remaining operator gates.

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

The CI-only `scripts/ci/test-finalization-populated-upgrade.sh` creates a disposable PostgreSQL database from immutable pre-v2 commit `78f88b8c9768`, seeds historic subscriptions, profiles, reviews, reports, deliveries and counters, then applies explicit forward migrations and checks retained records with `db:verify`. The production-quality PostgreSQL workflow runs this fixture across child/parent PRs and `develop`/`master` pushes; prior CI evidence is linked below and the revised continuous gate requires its own passing run. Other narrower per-child migration tests remain independently useful; a live staging backup/restore rehearsal is still blocked. Preserve subscriptions, historic reports, statistics, permissions, profile links and old delivery rows. Never run `db:reset` or `db init fresh` on existing user data; take an encrypted backup, record the schema version and test restore before a forward-only migration. Roll back application traffic to compatible code; when migration is not safely reversible, **restore a verified snapshot**, don't drop tables to approximate a rollback.

## Product and distributed-review acceptance matrix

**Evidence baseline (2026-12-06, not an approval to deploy):** [Production Quality CI #47638683718](https://github.com/KiT-Maverik/iron-bro/actions/runs/47638683718) and [Signal Database Integration #47638683761](https://github.com/KiT-Maverik/iron-bro/actions/runs/47638683761) both **passed on `ebac0f1`**, including 101 PostgreSQL integration tests, signed OAuth MCP→Express→PostgreSQL, production builds and a populated historical forward migration fixture. When this branch changes, these evidence links are a **prior checkpoint**, never proof of the new HEAD. Production/external launch approvals are NOT implied.

The populated migration smoke now runs in the production-quality PostgreSQL workflow on child and parent PRs and on `develop`/`master` push; it uses an immutable pre-v2 fixture and a separately named disposable local PostgreSQL database. All future runs require confirmation on their exact commit.

| Parent #132 invariant                             | Automated evidence on ebac0f1                                                   | Status                                                        |
| ------------------------------------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| 23 tools and no legacy registered issuance        | Registered tool allowlist; retiredRoutes negative route test                    | **PASS (registered surface)**; legacy contracts still PENDING |
| Verified account and owner isolation              | RSA signed bearer + Next MCP + typed client + real Express/PG; provisioner test | **PASS fixture**; real provider **BLOCKED**                   |
| One active frozen review; original report IDs     | reviewProtocol/frozenReviewSelection PG suites; 101/101 real PG tests           | **PASS automated**; staging chat **PENDING**                  |
| 10 concurrent agents; 100 and 192/3; 64/20        | distributed192 PG real parallel, retry, assignment gating and recovery          | **PASS automated**; external chat **PENDING**                 |
| Withheld warnings and protected result consent    | reviewLifecycle/securityReportGuard PG + backend OIDC step-up tests             | **PARTIAL**; joined browser/MCP consent E2E PENDING           |
| OIDC reauth, bound one-hour scoped grant          | Signed real backend ID-token fixture + browser unit tests                       | **PARTIAL**; live issuer/UX **BLOCKED**                       |
| Pseudonyms, data minimization, no paid gate       | Reporter/account and report policy tests; minimized live schema                 | **PARTIAL**; contract cleanup/legal review OPEN               |
| Optional Donate and 10-agent flagship UI          | Web content/SEO automated tests; no manual viewport evidence                    | Automated CI **PASS**; owner visual **PENDING**               |
| Fresh and populated PostgreSQL forward upgrade    | Pre-v2 SHA 78f88b8 disposable migration, historical rows preserved, db:verify   | **PASS CI fixture**; staging backup/restore **BLOCKED**       |
| Full production builds, formats and quality gates | CI 47638683718; Signal Database 47638683761                                     | **PASS on ebac0f1**; rerun on any later HEAD                  |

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
