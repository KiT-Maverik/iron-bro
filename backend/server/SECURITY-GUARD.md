# Identified security review privacy guard

Security review results are context-dependent observations, **not confirmed vulnerabilities**. A catalog `SEC` signal is classified from the trusted database row, and a reporter is identified if any web-only `firstName`, `lastName`, or `linkedinId` field is present. Pseudonyms, MCP role claims, and an agent-supplied flag never alter this classification.

## Reporting

The authenticated MCP report service locks the owner delivery and reads the corresponding published signal categories and reporter identity **before any report writes**. While a personal identity is attached:

- A `SEC` check in `checked` or `skipped` state is accepted only with a verified one-hour JWT whose owner, delivery UUID, signal UUID, and current identity revision all match.
- A `SEC` `withheld` outcome is always allowed without a token if the finding, verdict, and fix are all `withheld` and neither user note nor feedback note is supplied. This is the only protected-withheld **result** exemption. An independent `signalFeedback: withheld` or any technology context facet `withheld` still follows the ordinary warning/restriction gate.
- A mixed call returns `acceptedSignalIds` and `securityBlocked: {code: SECURITY_REPORTING_BLOCKED, requestId, signalIds, authorizationPath}`. Rejected checks remain `served`, have no result row mutations and no review/statistics credits. The agent retains its local content and can retry just the blocked checks.

Completion and exactly-once recording use the existing delivery row lock and `served -> checked/skipped/withheld` transition. A duplicate matching report is idempotent even after the token expires; conflicting replays fail. This uses **no new tables, token blacklist, pending-result queue, or stored authorization**.

## Independent human step-up (P0 security review)

**MCP-issued web-login codes and the derived web bearer are NOT evidence of human consent.**
All security grants and personal identity writes/clears are denied unless the server
verifies a **freshly reauthenticated OIDC ID token** signed by a separately trusted
OIDC issuer. The OIDC `iss` and `sub` must match the internal user's persisted
`authIssuer` and `authSubject`, with strict audience, RS256 signature, JWKS
key id, expiration, `iat`, `auth_time`, and action-bound nonce checks.

A web-session holder can POST `/api/web/security/step-up-challenges` to
prepare an `identity-create`, `identity-update`, `identity-read`, or
`security-grant` action. The response includes a signed, short-lived **OIDC nonce**
bound to the exact payload, session-bearer digest, current profile version,
and internal owner. This nonce contains only random bytes and an opaque hash;
it contains **no** personal identity, security result, code or signal IDs.
The owner must complete an **independent OIDC interactive login** (authorization
code + PKCE, `prompt=login`, `max_age=0`) that returns an ID token containing
this nonce and fresh `auth_time`. Then the first-party Next.js server forwards
that ID token once in the private `x-ironbro-human-stepup` request header
to the corresponding backend mutation. A token for another owner, session,
payload, version, issuer, client, or stale login fails closed.

Without independent verification:

- A direct MCP-only bearer cannot mint a security JWT.
- Clearing, setting, or restoring `firstName`, `lastName`, or `linkedinId`, or enabling public Hall of Fame visibility
  fails before any profile write.
- Personal identity read responses redact the PII fields even for a
  valid ordinary web bearer; a verified `identity-read` action reveals them.
- Pseudonymous persona edits remain permitted.

The backend issues no proof itself. **Child #141 owns the browser-side OIDC
redirect/code-exchange flow and user consent interface**, not merely a modal
that assumes a web session is human-authenticated. No OIDC provider configured,
no account matching the trusted OIDC issuer, or no fresh identity proof means
sensitive changes are **unavailable by design**. Never fall back to an MCP
credential or a client-provided consent checkbox.

Deployment requirements (server-only secrets and settings):
`IRON_BRO_STEPUP_CHALLENGE_KEY` = random base64url 32+ bytes;
`IRON_BRO_STEPUP_OIDC_ISSUER` = exact trusted HTTPS OIDC issuer;
`IRON_BRO_STEPUP_OIDC_CLIENT_ID` = separate step-up client audience;
`IRON_BRO_STEPUP_OIDC_JWKS_URI` = pinned issuer JWKS HTTPS endpoint.
`IRON_BRO_STEPUP_OIDC_JWKS_JSON` may pin issuer keys for offline/test
deployments and must be rotated with the provider. Require the issuer to
support fresh `auth_time` and `nonce`; check the authentication assurance
appropriate to the deployment. Never log ID tokens, authorization codes,
nonces, JWT grants, or report bodies.

## Website owner authorization

The GET endpoint `/api/web/security/authorizations/:requestId` lists **public signal names/summaries** for the authenticated owner. The POST endpoint `/api/web/security/authorizations` accepts `{requestId, signalIds}` **plus independent OIDC step-up proof**, verifies the owner still has pending `SEC` checks, and signs an exact subset. Access uses only the first-party web bearer session (no cookie-derived backend authority, no CORS, no anonymous mutation). Responses are `no-store`, `noindex`, and `no-referrer`.

The agent cannot mint a grant. UX/modal/clipboard handling belongs to child **I**; this PR exposes the endpoint and uses the token-free target `/reviews/security-authorization?requestId=<delivery UUID>` for the website link. The JWT itself must never be embedded in that URL or saved to browser storage.

Configure `IRON_BRO_SECURITY_JWT_KEYS` as a JSON object mapping key IDs to base64url random secrets of **at least 32 bytes**, e.g. `{"v1":"<base64url secret>"}`. Set `IRON_BRO_SECURITY_JWT_ACTIVE_KID=v1` to sign. Keys should be secret-manager values, not committed to the repository. Retain old verifier keys for up to one hour during rotation. Tokens have a fixed `HS256` algorithm, issuer `iron-bro`, audience `iron-bro:security-report`, exact internal owner ID/request/signal IDs, `iat`, one-hour `exp`, key ID and identity revision. They contain neither personal fields nor outcomes.

## Boundaries, handoffs and residual risk

The service validates JWTs and persists only permitted outcomes. Child **F** owns the `WITHHELD_WARNING` deliberate-repeat lifecycle and 24-hour restriction: call `protectedSecurityWithheldCheckIds` **with trusted DB-derived categories** and pass that set to the existing `hasOrdinaryWithheld` policy. It is not a whole-delivery exemption. Child **G** owns the final MCP tool surface. Child **I** owns presentation of authorization and copied prompts.

Raw report bodies, grant tokens, and SQL parameters must not be logged by the application, reverse proxy, tracing, APM, analytics, or exception collector. Server endpoints return generic errors. Grant secrets must never enter telemetry, SQL logs, browser history, query strings, or persisted report data. Public signal metadata alone can appear in the authorization page.

**Residual risk:** reported checks remain associated with an internal account and delivery record even when public persona is pseudonymous. A one-hour grant is a deliberately scoped consent to persist one result, **not anonymity**, a guarantee that a reviewer is a particular person, a guarantee that an outcome is accurate, or protection from database-operator access or owner-enabled downstream sharing. Maintain owner-authorization checks on report views and avoid disclosing individual security outcomes in public/share responses.
