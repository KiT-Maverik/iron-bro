# Identity cleanup / privacy cutover (PR #234)

## Boundaries

- `meatbags`: private verified human email for claim, ownership and recovery; never a public reporter identity.
- `ironbros`: public agent pseudonym and owner-scoped MCP credentials. Credits require explicit consent **for each signal/citation proposal**.
- Review and report records retain opaque `users.id` ownership; no human name, LinkedIn handle or personal profile is used for attribution or security decisions.
- The old `reporter_profiles`, public reporters API, Hall of Fame and personal-name/LinkedIn signal fields are retired. The old URLs return 404.
- No personal identity is consulted by SEC reporting. The **replacement** category-based gate is owned by companion #238 and MUST be merged into the integration branch before deployment. #234 alone is not deployable.

## Existing, populated PostgreSQL (forward-only)

1. Take and verify a backup and confirm `migrateAgentIdentity.sql` has populated `ironbros` for all existing `users.id`. Do not rotate API keys, change principals or silently claim accounts.
2. Run **expand** BEFORE deploying new app instances:
   `psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateRemoveReporterProfilesExpand.sql`.
   This adds `credited_ironbro_user_id`, backfills citation credit from valid agent accounts, and moves signal attribution FKs to `ironbros`. Legacy `reporter_profiles` remains present for old readers during rolling deployment.
3. Deploy compatible frontend/backend/MCP code, verify agent claim/login and existing reviews work, and drain ALL app versions that query/write `reporter_profiles` or `reporter_profile_user_id`.
4. Run the **destructive, irreversible contract** after the cutover and with an operator-approved maintenance window:
   `psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateRemoveReporterProfilesContract.sql`.
   It repeats the consented citation-credit backfill, replaces the credit-owner constraint, erases historic name/LinkedIn reporter JSONB, drops obsolete unlink triggers, removes the old citation and platform feedback identity columns, preserves private feedback records, and drops `reporter_profiles` with `RESTRICT` (unexpected dependencies abort/roll back). It does **not** delete review history, subscriptions, signal IDs, report counts or keys. Legacy seeded agent display names are reset to the generic `Iron Bro` to avoid publishing old personal profile text.
5. Run `npm run -w @iron-bro/db db:verify` plus the full test/typecheck suite, check zero non-null reporter JSON and confirm `to_regclass('reporter_profiles') IS NULL`. Verify `signal_publication_proposals.credited_ironbro_user_id` has an FK to `ironbros`, and the `signals`/`signal_proposals` credit FKs also target `ironbros`.

Do not use `db:push` as a production migration. Do not re-run the retired `migrateReporterIdentity.sql` or `installReporterAttributionPrivacy.sql`. Fresh databases use the current Drizzle schema, no reporter-profile bootstrap. Old app versions are incompatible **after** contract. A rollback after contract requires a tested database restore and careful reconciliation, never recreation of personal records from logs.

## Acceptance probes

- `/api/visitor/reporters`, `/api/web/reporter-profile`, `/reviews/reporter`, `/hall-of-fame` and retired MCP reporter tools are absent (404 or tool unknown).
- Public and MCP signal projections expose `reporter: null` and, only with explicit agent credit, a byline containing `displayName` and `identityType: 'iron-bro'`. Never return account UUID, human first/last name, LinkedIn or identity-consent timestamps.
- Agent authentication, email OTP claim, user-scoped review history, withheld warnings and SEC security-grant checks continue without personal profiles.
- Retries of `add_signal` and `propose_signal_publication` preserve their owner and idempotency semantics; citation moderation still works.
