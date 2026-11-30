# @art/db — Iron Bro database

Drizzle ORM / PostgreSQL schema package for the Iron Bro signal catalog, authenticated MCP reviews, credit accounting and optional paid access. No live database has been modified.

## Tables

| Table | Purpose |
| --- | --- |
| `signals` | Editorial review-signal catalog with controlled categories and flexible technology facets |
| `users` | Stable identity from external OAuth issuer + subject; no passwords or OAuth tokens |
| `review_sessions` | Authenticated review, access mode, current batch, lifecycle and reward eligibility |
| `review_checks` | Every signal served in a numbered batch and its reported outcome |
| `credit_transactions` | Append-only integer-credit ledger: welcome, spend, reward and refund |
| `subscriptions` | Payment-provider subscription entitlement snapshot |

`review_checks` references `review_sessions` and `signals`, with one row per (session, signal) and an index for (session, batch). Session deletion cascades to checks; referenced signals cannot be deleted. Users and billing records are not deleted by cascading a session.

## Credits and batching — server transaction contract

One **credit grants one review session**, not one batch. A new account receives **3 welcome credits once**. After these, a user either pays for a subscription or earns a credit back by returning a complete timely report. Paid reviews do not require reporting.

1. **Create account**: identify by the validated OAuth `(authIssuer, authSubject)`. Insert the user and one `welcome: +3` ledger entry transactionally. The unique welcome index prevents double grants.
2. **Start review**: authenticate the user, lock the account for credit accounting, and atomically create a review session. If accessing by credit, require a positive balance and insert `review_spend: -1`. For a valid subscription, record `accessType = 'subscription'` without spending a credit. Set an explicit expiry and serve the first batch within the same transaction (or cancel/refund safely if provisioning fails).
3. **Issue a batch**: increment `currentBatchNumber` from zero and create `review_checks` rows with matching `batchNumber`, `checkStatus = 'served'`. No batch receives an additional credit charge.
4. **Report the current batch**: accept one complete, strictly validated MCP report for **exactly** the issued signal IDs, with a `checked` or explicit `skipped` outcome for each signal. Validate the authenticated owner, active non-expired session, current batch number, expected signal set, and write the results transactionally. Reports for older batches are rejected.
5. **Advance without reporting**: if the current batch still has any `served` checks when the agent requests a new batch, atomically set `rewardEligible = false`, **permanently forfeit the credit refund**, then increment the batch number. Leave old checks as `served`: do **not** backfill `skipped`. They may never be updated or completed retroactively. No second credit is charged.
6. **Finish**: if all issued batches are reported, `rewardEligible = true`, and the session used a credit, mark the review completed and insert **exactly one** `report_reward: +1` in the same transaction. A completed session with an unreported batch gets no reward. An optional `refund: +1` is reserved for service failures, not intentional bypass; it must never be combined with a reward for the same review.

The session records `currentBatchNumber` (0 before any batch), `rewardEligible`, `status`, `expiresAt`, `completedAt` and `reportedAt`. `reportedAt` denotes completion with a full report, not partial batch reporting. The `rewardEligible` transition to false must be **irreversible in the application**.

**Important:** the database defines constraints and idempotency keys, but does **not yet implement the MCP server, OAuth, subscription webhooks, atomic credit-spend code, batch-advance locks or an enforcement trigger against late writes**. The server must serialize concurrent requests (e.g. `SELECT ... FOR UPDATE`), use an authenticated session owner rather than trusting client-supplied `userId`, and perform balance checks, batch transitions, completion and ledger inserts transactionally. Unique ledger indexes prevent replayed `welcome` and per-session event types, but the service must also prevent contradictory `refund` + `report_reward` and enforce matching user/session ownership. Do not count client claims as verified code inspections.

## Report contract and persisted results

`src/schemas/reviewBatchReport.schema.ts` exports strict, browser-safe `ReviewBatchReport_Schema` and `ReviewBatchReportItem_Schema`. An MCP batch report includes `reviewId`, `batchNumber`, and one full object per issued signal with **all** these fields:

```ts
{
    signalId: 'CI-001',
    checkStatus: 'checked', // checked | skipped
    finding: 'not-found',  // not-found | suspected | not-applicable | skipped
    userVerdict: 'skipped', // confirmed | false-positive | irrelevant | trivial | spam | skipped
    fixStatus: 'skipped',   // deferred | wont-fix | fixed | skipped
    userNote: 'skipped',    // skipped or a user-authorized note
}
```

For a skipped check, the other four fields must equal `skipped`. A checked signal requires a real finding. User verdict, fix status and note can be present only for suspected findings; a non-skipped fix status requires a `confirmed` or `trivial` verdict. The MCP service must verify that any provided *user* assessment actually came from the user; the agent must not fabricate it. Schema validation cannot prove user consent.

`review_checks` is **not** identical to the wire contract: a newly served row has `checkStatus = 'served'`, `finding = null`, and optional assessments `null`. Once a valid report arrives, `skipped` on an unchecked signal is persisted as `checkStatus = 'skipped'`, `finding = null`; a skipped assessment/note is persisted as `null`. A checked row requires `finding` and `checkedAt`; unperformed checks never get a checked timestamp. The database CHECK constraints also prohibit `false-positive` with `fixed`.

A missing report, `served` row or `not-found` claim must **never** be interpreted as independently proven repository health. Data collected from agents is self-reported.

## Identity, payment and security boundaries

`users` stores only issuer and stable subject. Store neither passwords nor OAuth access/refresh tokens. Verify token signature or introspection, issuer, audience, expiry and scopes in the MCP service before resolving a user. Session IDs are not authorization credentials.

Credit balance is `SUM(credit_transactions.amount)` per user. Fixed-value CHECK constraints require `welcome=+3`, `review_spend=-1`, `report_reward=+1`, and `refund=+1`. The user welcome entry is unique; each session event type is unique. No mutable balance column is maintained. Lock the user or another stable account-level row before calculating and spending credits to prevent concurrent overspending.

`subscriptions` stores provider identity, provider subscription ID, lifecycle status and current paid-through timestamp. A subscription is not considered usable merely because a client claims `active`: payment-provider webhooks and authoritative reconciliation must validate entitlements; service policy determines which status/expiry combinations confer access.

Sending review results to Iron Bro remains an explicit user choice: users can spend credits without reporting, or pay instead. Do not send source code, repository names, file paths, secret values or logs by default. `userNote` is optional editorial context and must be user-authorized before sending; exclude it from public or commercial aggregates by default.

## Signal catalog and model metadata

`signals.categories` is an array of PostgreSQL `signal_category` enum values from the 13 existing catalog directories: `architecture`, `ci`, `context`, `dependencies`, `documentation`, `frontend`, `github`, `mcp`, `security`, `skills`, `testing`, `tooling`, and `types`. Changing these categories requires an explicit schema migration.

`languages`, `frameworks`, `runtimes`, `ecosystems`, `tools`, and `agentEnvironments` remain open `text[]` lists for periodic curation. An empty language/framework list means unclassified; `['agnostic']` explicitly means independent of the facet and cannot coexist with specific values. `updatedAt` is maintained on Drizzle updates, not by a raw-SQL database trigger.

Obsolete `legacyId`, `basis`, `conversationContext` and `catalogVersion` are deliberately excluded from the DB. Historical Markdown remains untouched. No catalog snapshot history is stored. Optional model/agent metadata in reviews is *not* verified provenance; self-reports must not be presented as trusted identity.

## Safe schemas and commands

The existing Drizzle-to-Zod generator creates **12** insert/select schemas in **6** generated files:

- `signal.schema.ts`, `user.schema.ts`
- `reviewSession.schema.ts`, `reviewCheck.schema.ts`
- `creditTransaction.schema.ts`, `subscription.schema.ts`

Generated Request/Response variants cover date network conversion. The hand-authored strict MCP report contract is exported separately from `src/schemas/index.safe.ts`. Drizzle tables and DB client remain restricted; only Zod contracts and inferred types are browser-safe. The illustrative materialized view `signal_source_counts` is unchanged; there are no materialized telemetry statistics.

Run from `shared/db` after installing dependencies:

```sh
npm run generate:safe-schemas
npm run code:check-types
npm test
npm run app:build
npm run db:generate
```

Previous Art SQL migrations were removed. **Do not run `db:push` against a legacy Art database.** Generate and review an initial Drizzle migration for a new, empty Iron Bro PostgreSQL database before applying anything. No DB connections, live migrations or payment operations are performed in this PR.
