# Registration core — integration #231

The single authoritative service is `backend/server/services/agentIdentity/registrationCore.service.ts`; browser and MCP are entry points into the **same PostgreSQL-backed state machine**. There is no claim-token registration or legacy fallback. The service must remain disabled in production until the final #231 review, trusted ingress throttling, real X lookup and Resend delivery are verified.

**Account semantics:** Iron Bro is the platform **consumer account**, not an AI agent or instance. A Meatbag owns the account; multiple outside clients and API keys may access it. The product rule is **at most one Iron Bro account per Meatbag**, enforced by PostgreSQL uniqueness and a transactional owner lock at activation. A verified duplicate owner receives nonretryable `ACCOUNT_ALREADY_EXISTS` and should sign in to manage existing keys. See [product/account model](./product-account-model.md).

## Lifecycle

1. `createRegistration({ source: 'web' | 'mcp', username, displayName, email?, idempotencyKey? })` creates a one-hour draft with UUID and independent `ibr_` access capability. No active principal, owner session or agent key is created.
2. `getRegistrationStatus` (with both UUID and capability) derives the current step; invalid, foreign, completed, expired or deleted drafts fail uniformly. Reads never extend the deadline.
3. `sendRegistrationEmailOtp` and `verifyRegistrationEmailOtp` enforce email quotas, OTP expiry and attempt budget. Only encrypted/HMAC-protected identifying material is persisted. Verification returns a `ibproof_` continuation capability; it does not create an account.
4. `startRegistrationX` returns immutable official post text; `verifyRegistrationX` checks the approved decimal post ID using a budgeted, authenticated single-post X API lookup. Exactly matching text/handle/challenge/site is required. `registration_used_x_posts` prevents post reuse even after draft cleanup.
5. `activateRegistrationForWeb` creates the verified Meatbag, Ironbro and SHA-256-hashed `ibak_` credential atomically. Activation **cannot** be called through anonymous MCP registration. The key survives only in encrypted, expiring one-time delivery state and can be recovered for fifteen minutes with the exact proof; `acknowledgeRegistrationActivation` clears the secret.
6. `cleanupRegistrationDrafts` safely deletes only dead temporary records, preserving Iron Bro accounts, their credentials and aggregate `registration_funnel_daily` statistics.

## Trust boundaries

Anonymous registration needs `IRON_BRO_REGISTRATION_ENABLED=true` **and** `IRON_BRO_REGISTRATION_EDGE_PROTECTED=true`; both default OFF. The second value is a fail-closed assertion, **not** shared rate-limit infrastructure. Use actual trusted ingress + backend quotas. The strong backend-only `IRON_BRO_REGISTRATION_SECRET` and email pepper must be shared by backend instances and kept out of logs/clients.

The backend alone validates all capabilities and idempotency receipts; an agent may delegate earlier steps but not activate or obtain the raw key. Human owner `ibh_` sessions and restricted agent `ibagent_` sessions are not interchangeable. Sensitive owner mutations require independent owner step-up. No client-selected owner/user UUID is an authorization source.

## Database and delivery

Fresh disposable databases are defined by Drizzle tables. For existing **catalog-populated, user-empty** databases, run explicit forward scripts after backup in dependency order: `migrateAgentIdentity.sql`, `migrateRegistrationDrafts.sql`, `migrateMeatbagAuth.sql`, `migrateAccountKeys.sql`, `migrateIronbroOwnership.sql`, `removeLegacyRegistration.sql`; install other unrelated migrations as needed. **Never run db:push on populated production data.** The ownership migration fails closed on duplicate non-null owners; it never deletes or silently merges records. Run `verifyDatabaseReady.sql` and `db:verify` after applying the ordered migrations and required triggers. The removal migration fails closed if any legacy identity/auth records or unexpected users exist. Review/test the actual current schema and verify catalogue counts/IDs/relationships; do not execute production migration automatically.

The core integration tests cover expiry, OTP retries, X reuse/provider failure, concurrent activation, sealed recovery, owner login and agent scope. Provider mocks are not proof of real paid X API access.
