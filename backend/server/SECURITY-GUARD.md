# Category-scoped human reporting safeguards (PR #238)

A safeguard controls **report submission**, never the agent's ability to inspect local
code. The backend derives every issued signal category from trusted catalog records,
not a caller flag. `SEC` requires human authorization by default; other catalog
categories do not. All owner overrides are per Iron Bro (the immutable `users.id`
principal of `ironbros.user_id`), not global to a shared meatbag.

## Persistence and settings API (contract for #242)

After applying `migrateAgentIdentity.sql`, run
`migrateIronbroSafeguardPolicies.sql` before deploying code using this policy.
There is one row per non-default override, keyed `(ironbro_id, category)`.
Adding a new category or Iron Bro does not require any insert/backfill.
The category column uses the same `signal_primary_category` database enum as
published signals (codes such as `SEC`, never display labels).

The existing authenticated, no-store browser bearer scopes requests to exactly
one Iron Bro. GET `/api/web/security/safeguards` returns
`{ironbroId, policies:[{category,label,defaultRequireHumanApproval,requireHumanApproval,override}]}`.
An `override` of `null` means the default is effective. PUT to the same route
requires `{category,requireHumanApproval,expectedRequireHumanApproval}` and the
private `x-ironbro-human-stepup` header. A stale expected value fails with
`POLICY_CONFLICT` (409) instead of overwriting a concurrent setting. Setting
a category back to its default deletes the override. No MCP policy mutation exists.
`#242` owns the owner-facing toggles and explicit confirmation of disabling SEC.

A web session derived from an MCP login is NOT human approval. Both policy writes
and security grants require a fresh verified human email challenge through
`POST /api/web/security/step-up-challenges` and
`POST /api/web/security/step-up-verify`, using action `safeguard-update` or
`security-grant` with the exact mutation payload. The one-time step-up proof
is bound to the browser session, Iron Bro principal, payload, action and the
current verified human owner. Identity-only actions also retain their separate
profile revision binding. A claimed verified human owner must exist. Challenge
codes and proofs are short-lived, attempt-limited and never accepted on MCP routes.
This is email-OTP step-up, **not** OIDC reauthentication.

## Report enforcement and owner grants

At report time the service holds the delivery-row lock, then a shared lock on
the Iron Bro owner row, and reads all category overrides inside that transaction.
A policy PUT locks the same owner row exclusively. For a legacy or unclaimed
principal without a verified human owner, ordinary non-SEC checks remain
reportable under existing rules. Default SEC remains protected, even if a
stale override from an earlier owner attempted to disable it. Enabled
non-SEC overrides still block disclosures; there is no way to mint an owner
grant until the Iron Bro is claimed by a verified human. The MCP ingress
retains its existing `requireClaimedIronbro` admission gate; this report
service compatibility rule protects historical or internal provisioned
principals without bypassing MCP authentication. The effective policy at
enforcement time wins, even for previously issued checks. A change never
retroactively alters committed results/statistics. This also serializes absent
default rows with updates, avoiding phantom override races.

An enabled category blocks all pending non-withheld results lacking the exact
owner-authorized JWT. Mixed calls still accept unaffected checks. The MCP report
response returns `securityBlocked: {code: "SECURITY_REPORTING_BLOCKED",
requestId, signalIds, authorizationPath}` and `acceptedSignalIds` for partial
progress. The link is token-free. No blocked result, note or statistics credit
is stored. The human authorization page lists only published signal names
and summaries for still-pending checks; owner approval can cover any exact
subset currently protected by the effective policy. The JWT is version 2,
fixed HS256 issuer/audience, one-hour expiry and scoped to Iron Bro ID,
delivery ID and exact signal IDs plus a pseudonymous SHA-256 binding to the
currently verified human owner. Transfer to a different human invalidates
earlier grants and pending step-up challenges. Legacy v1 profile-bound tokens
must be reauthorized after deployment. Key rotation uses
`IRON_BRO_SECURITY_JWT_KEYS` and `IRON_BRO_SECURITY_JWT_ACTIVE_KID`.
Report writes are one-time on the `served -> reported` transition, so exact
retries cannot count the same check twice, and conflicting replays fail.
No JWT, challenge code, notes or private findings may enter URLs, telemetry,
database grant tables or application logs.

A `SEC` result-level `withheld` with matching placeholders and no notes is
always accepted without a grant and does not trigger the ordinary withholding
warning. This existing category-specific exemption is **independent of the
safeguard switch**, so changing the safeguard policy never silently alters
withholding policy. Independent `signalFeedback: withheld` and withheld
technology facets still follow the ordinary warning and 24-hour restriction
rules. Non-SEC categories opted into safeguards retain ordinary withholding
policy; they do not receive SEC's exemption.

## Coordination and residual risks

- **#234:** Remove obsolete real-name/LinkedIn-derived `hasPersonalIdentity`
  gating independently. Safeguards do not consult personal profile fields.
  Human step-up still uses `currentIdentityVersion` for a challenge binding;
  #234 must preserve or replace that helper with a neutral account revision
  without turning off verification.
- **#236:** When issuance switches to immutable signal revisions, source the
  trusted category from the frozen _issued_ revision, not later catalog edits.
- **#242:** Consume the backend schemas and step-up action; do not provide an MCP
  pathway to disable safeguards. This PR updates the **existing authorization
  page**, not the new account Security settings UI. The authorization page
  displays real trusted categories, avoids removed name/LinkedIn consent
  language, and explicitly distinguishes SEC withholding from the ordinary
  withheld warning and potential 24-hour restriction.
- **CI:** The integration branch CI workflow now includes the privacy base
  (infrastructure PR #244). Production-quality unit/build/PostgreSQL checks
  must pass before this PR becomes merge-ready; committed tests alone do
  not establish correctness.

Residual risk: an agent can still see findings locally. A one-hour grant is
consent to record an observation, not confirmation of a vulnerability, anonymity
or a promise that previously logged content has vanished from backups. The
policy API does not modify baseline reporting consent.
