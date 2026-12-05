# Reporter identity: pseudonym and personal disclosure

## Security boundaries

A reporter is pseudonymous by default. The MCP `create_reporter_profile`
and `get_reporter_profile` tools, plus their internal `/api/user/reporter-profile`
transport, are restricted to `displayName` and a self-declared `identityType`
(`meatbag` or `iron-bro`). Neither role is verified and neither grants access,
reputation, voting rights, or ownership of review outcomes.

Legal first and last names and personal LinkedIn `/in/` identifiers are
**optional** and live in the reporter profile table, not the MCP profile
contract. Only existing authenticated browser-session routes at
`/api/web/reporter-profile` can write them. Browser edits that introduce
or change a non-null field require `consentToPersonalAttribution: true` in
the same request; UI displays the specific warning. Clearing these values
is allowed without a new disclosure, and clearing all resets the
acknowledgement timestamp.

**Important authentication limitation:** the existing Iron Bro browser
session is bootstrapped from an MCP-generated one-time login code.
MCP credentials alone cannot call `/api/web/reporter-profile`, but an
agent that obtains a login code could theoretically exchange it for a
browser token. This is **not cryptographic proof of human presence**.
Review the sign-in/consent threat model before release; a truly
human-exclusive action needs a stronger independent user-presence proof
or human identity provider. No stronger guarantee is asserted by #134.

PII detection on pseudonyms is heuristic: it rejects obvious emails,
web addresses, handles and phone-like numbers but cannot identify
every real name, employer or sensitive detail. Never treat `identityType`
or a successful validator as assurance of anonymity.

## Public attribution

The Hall of Fame includes only `showOnLeaderboard=true` profiles
with published signals credited to that profile. An independent,
opaque `publicId` appears in its URL; no account IDs or review joins
are emitted. Without a personal-disclosure acknowledgement, the
public projection returns the pseudonym and null personal fields.

Previously published `signals.reporter` JSON can contain historic
personal data. For published signals connected to a reporter account
via `reporter_user_id`, both public catalog and MCP projections redact
that snapshot until the account's website acknowledgement exists.
Historical editorial bylines **without** an account association
remain independent published content. Publisher attribution is NOT
permission to share the contributor's private review outcomes.
`add_signal.attributeToMyAccount` remains a separate, explicit
per-proposal decision.

## Privacy Guard integration (#140)

`hasPersistedPersonalReporterIdentity(userId)` in
`backend/server/services/reporterProfile/reporterProfile.service.ts`
is the server-derived integration point. It inspects all three stored
human fields, not a caller-controlled role, checkbox or timestamp.
The guarded review/report transaction and any single-write approval
logic belong to #140, not this PR.

## Safe upgrade of an existing database

1. Back up the existing production database, including
   `reporter_profiles`, `signals`, their account links and proposals.
2. Apply only the reviewed additive migration:

    ```sh
    psql "$DATABASE_URL" -v ON_ERROR_STOP=1 \
      -f shared/db/scripts/migrateReporterIdentity.sql
    ```

3. The migration preserves preexisting names, LinkedIn details,
   leaderboard preferences, public IDs and signal credit associations.
   Existing profiles receive a neutral display label and null
   `personal_identity_consent_at` (no presumed renewed consent).
4. Verify the canonical schema and startup requirements:

    ```sh
    npm run -w @iron-bro/db db:verify
    psql "$DATABASE_URL" -v ON_ERROR_STOP=1 \
      -f shared/db/scripts/verifyDatabaseReady.sql
    ```

Do **not** run `db:init:fresh` or an unreviewed Drizzle push on
populated production data. A second execution of the migration is
idempotent. Fresh installations use the updated canonical Drizzle
schema and should not run the legacy migration.

## Verification

- Contract tests reject PII keys for MCP/API and exercise voluntary
  browser identity fields, pseudonymous public reporter projections,
  validation and nullable DB fields.
- `npm run -w @iron-bro/server test:postgres` includes the new
  `reporterProfile.postgres.integration.ts` tests for persisted consent,
  public catalog redaction, owner isolation and Privacy Guard inputs.
- On a compatible GitHub Actions PR, include
  `<!-- ci:reporter-identity-migration-smoke -->` in the PR body to run
  `scripts/ci/test-reporter-identity-upgrade.sh`, which creates its own
  disposable local PostgreSQL database and upgrades a populated
  baseline with a credited signal.
- The #134 PR base branch is not currently selected in the CI workflow's
  `pull_request.branches` filter. Therefore **tests are not automatically
  executed on this child PR**; run full production quality and PostgreSQL
  integration at the #132 integration gate before merging to develop.

## Child boundaries

#141 owns the later dedicated humorous consent/modal visuals; #134
provides the field/data, consent semantics, web form and backend
authorization boundary. #140 owns the protected security result guard.

## Reporter credit and deletion safety

Individually opted-in signal attribution is independent from profile directory
visibility. Published signal detail and MCP issuance carry
`reporterPersona: { displayName, identityType, publicId, hasPublicProfile }`
for account-linked signals, without transmitting account IDs, review IDs or
personal identity fields. `hasPublicProfile` controls whether the byline links
to the Hall of Fame. If no reporter is linked, the field is null.

The PostgreSQL `signals_scrub_reporter_on_unlink` and
`signal_proposals_scrub_reporter_on_unlink` triggers remove legacy personal
attribution JSON when the linked account changes or disappears. This includes
the `ON DELETE SET NULL` update caused by deleting a contributor profile
or the owning account. Never remove these triggers during migration; the
startup/readiness check now fails closed when they are missing.
