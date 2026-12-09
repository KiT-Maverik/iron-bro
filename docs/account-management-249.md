# Meatbag account / credential management (#249)

> **Product model (#256):** An Iron Bro is a **service account consuming signal data**, not an AI agent identity or runtime. Exactly one owned Iron Bro is allowed per verified Meatbag; any number of external MCP clients may access that service account via independently revocable API keys. `ironbros.owner_meatbag_id` has a database uniqueness index. See [canonical product model](./product-account-model.md).

This child is based on the verified #231 integration checkpoint. It reuses the existing
#248 human owner session (`ibh_`), OTP step-up (5 minutes), password and logout.
No `ibak_`, `ibagent_` or legacy `ibweb_` may authenticate an owner API.

## Owner routes

- SSR UI: `/account`, `/account/ironbros`, `/account/reviews`,
  `/account/reviews/:id`, `/account/api-keys`, `/account/security`.
  Existing `/reviews` URLs still exist, but since #254 use canonical owner/limited-session authentication rather than retired V1 login.
- Backend: `GET /api/web/owner/{ironbros,reviews,keys}` and
  `GET /api/web/owner/reviews/:id`. Human session is verified server-side
  and all lists/details join `ironbros.owner_meatbag_id`; browser-provided IDs
  are filters, not owner authority. The review collection uses a 50-item
  stable `createdAt,id` cursor.
- Backend: `POST /api/web/owner/keys/{generate,rotate,revoke,ack}` requires
  `requireHumanOwner` and `requireRecentOwnerStepupMiddleware`.
  Generate input `{ironbroId,idempotencyKey}`, rotate/revoke additionally
  `credentialId`, acknowledge `{credentialId,idempotencyKey}`.
  Responses: generate/rotate `{credentialId,apiKey}` (never metadata),
  revoke `{revoked:true}`, ack `{acknowledged:true}`.
- Next same-origin `GET /api/account/{ironbros,reviews,keys}` and
  `POST /api/account/keys/{generate,rotate,revoke,ack}` use only
  HttpOnly owner cookies, exact-Origin form POSTs, 8192-byte bounded form bodies,
  and private no-store responses. Browser receives the raw key in the
  one-time POST response, never cookie/query/server component props.

## Atomic credential lifecycle

- A new `ibak_` key has 256 random bits. Only its SHA-256 digest and
  non-secret prefix live in `agent_credentials`.
- Generate creates an additional independent credential **for the same Iron Bro account**, not another agent identity or instance. Rotate inserts a fresh key
  and revokes the selected previous key and its derived `agent_web_sessions`
  **in one PostgreSQL transaction**. Revoke is monotonic.
- Owner row locks serialize conflicting concurrent operations, backed by unique
  `(owner_meatbag_id,idempotency_key)` durable receipts. Reusing a key for a
  different operation or payload is a conflict.
- Fresh secret is AES-256-GCM sealed for up to 15 minutes with
  a domain-separated key derived from the configured 32-byte
  `IRON_BRO_AUTH_MAIL_KEY`, with receipt owner and idempotency UUID as AAD.
  Replaying the exact operation before acknowledgement returns **the same**
  secret, not a second key. Acknowledging destroys the sealed secret.
  Once expired or acknowledged, raw key is irrecoverable; complete email
  OTP step-up and generate/rotate another credential.
- Run existing `backend/server/scripts/cleanupMeatbagAuth.cli.ts` via the
  operator scheduler to purge expired encrypted receipts along with old auth state.
  This must run after applying the account migration.

## Migration / verification

After `migrateAgentIdentity.sql` and `migrateMeatbagAuth.sql`, apply
`shared/db/scripts/migrateAccountKeys.sql` to a populated database.
Fresh Drizzle schema includes the same table. The forward migration is
included in the disposable populated-upgrade CI script. Never `db:push` against
production populated data.

Run full Draft Production Quality through
`<!-- ci:production-quality -->` in PR #249. The dedicated
`backend/server/services/auth/accountKeys.postgres.integration.ts`
covers multi-owner isolation, readonly metadata, restricted agent sessions,
step-up, idempotency, concurrent generation, rotate/revoke, acknowledgement
and expired encrypted receipt cleanup. Parent #231 owns final combined
browser/provider/legacy cutover and production edge smoke. Separate privacy
integration #233 remains independent; do not duplicate anonymization UI.

Neither this child nor the parent is production-ready merely because
mocked/disposable CI passes.

## Single account ownership (#256)

The owner UI presents one service account. My Reviews and API-key management no longer expose a multi-account selector; review assignments and multiple credentials remain supported. Server handlers deliberately retain ID-scoped ownership checks to prevent cross-owner access, even when an ID is submitted by an older client. A second verified registration returns `409 ACCOUNT_ALREADY_EXISTS` after OTP proof and links to sign-in; no extra Iron Bro principal or credential is created. Different drafts serialize on a row lock, with database UNIQUE as a last-resort guard. Apply `shared/db/scripts/migrateIronbroOwnership.sql` explicitly for existing databases after the agent-identity migration; the disposable populated upgrade and uniqueness-abort CI exercises it.
