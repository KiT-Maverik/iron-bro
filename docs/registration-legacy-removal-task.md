## Parent: #231 — remove legacy registration and compatibility

### Product decision (repository owner, 2026-12-09)

The production database contains catalog data only (signals, signal sets, books/publications and related catalog data). There are no existing users whose registration or authentication needs backward compatibility. There is no need to ship the old registration flow or migrate legacy users to the new flow. The new unified Web/MCP registration is the sole supported implementation.

Work in this child branch, targeting `feat/claim-email-x-registration-funnel`, never directly into develop. Read #231, its integration contract and the latest parent fixes before implementation. This is an implementation task, not merely an audit.

### Scope

- Remove the old MCP-first seven-day claim registration implementation, its old MCP tool fallback, Next /claim pages, claim BFF routes, Express legacy registration/claim endpoints, obsolete DTOs, helpers, cookies, tests, docs and dead dependencies. Retain the canonical new registration-only MCP tools, Web stepper, one-hour draft, email/X verification, proof-bound Web activation, sealed key recovery, owner sessions and restricted agent-key sign-in.
- Remove V1/V2 switching and version-specific naming where it exists solely for backward compatibility. Keep explicit production enablement/kill switch, actual trusted-edge/WAF protection, quotas and provider security; do not conflate removal of version selection with permission to enable registration in production.
- Remove legacy `ibweb_` login/session compatibility and old review UI/API adapters where superseded; preserve review functionality, review permissions, account history and active canonical security grants/step-up mechanisms. Trace consumers before removal; do not delete unrelated code merely because it lives in an older file. Canonical owner and limited-agent routes must work without legacy fallback.
- Remove unused legacy registration schema (e.g. `agent_claims`, `registration_flows`) and their obsolete schema exports, grants, readiness checks, migration/test wiring. Check dependencies carefully: keep canonical agent identity, credentials, users, owner tables, registration drafts/actions/aggregate funnel, reviews, signals, signal sets, books/sources and all unrelated functionality.
- Provide explicit safe forward SQL for any legacy tables already present on deployed databases, with dependency ordering, catalog preservation and a fail-closed precondition if unexpected legacy user data exists. Do not execute production SQL, truncate users or catalog data, reset the DB, or use db:push against a populated DB. Where migration scripts are only unshipped additions, consolidate them appropriately after checking actual develop history and migration dependencies. No historical-user migration or compatibility layer is required for this feature.
- Remove obsolete dual-flow documentation, feature flag setup, and V1 tests; retain or replace meaningful security/negative/regression coverage. Keep production release gates for real X, Resend and trusted ingress. Respect privacy integration #233 as awareness only, not a separate implementation task.

### Acceptance criteria

- Exactly one registration flow, one canonical state machine, no legacy registration routes/tools/fallbacks, no unused claim tables or flags.
- Web-only and MCP-to-Web registration, email proof handoff, OTP/X, activation/recovery/ack, owner/agent auth, keys/rotation and logout pass; no machine-to-owner privilege escalation.
- Fresh database and explicit forward upgrade of catalog-populated/user-empty database tested, with catalog row counts/IDs/relationships preserved. Unexpected nonempty legacy identity data must fail safely rather than be silently destroyed. Do not weaken unrelated migration regressions.
- Full relevant typecheck/lint/tests/production builds, PostgreSQL and Chromium CI. Formatting is handled automatically at Ready for Review; no formatting-only review needed.
- Publish an implementation report on this PR with removed surfaces/schema, remaining intentional security flags, migration commands/order, actual test results, and blockers. Parent #231 owns final integration/coordination. Do not merge #231 or deploy/enable registration.
