# Distributed review assignments (PR #146)

This change supplies durable allocation primitives to the frozen selection from PR #137. **It is a backend/DB foundation, not a new MCP tool surface.** Follow-up PRs #138 (lifecycle) and #139 (MCP contracts) must explicitly wire the functions below.

## Canonical distinctions and invariants

- One `review_sessions` row owns a single ordered, immutable `review_session_signals` snapshot. `selectionLimit` limits total population, **not** delivery size.
- `parallelAgents` is an optional work-handle count. Omitted / `1` preserves sequential behavior, storing **zero** assignment rows; `2..64` creates nonempty deterministic contiguous partitions, each with its own `next_position`. Requests exceeding the frozen population fail with `ASSIGNMENT_OVERSUBSCRIBED`; they never clamp.
- `batchSize` is still the strict `10|20|30|40|50` **per-delivery** size. For example, 192 frozen signals with 3 assignments and batch size 20 produce 64 positions per assignment, issued in `20+20+20+4` successful deliveries each.
- `review_agent_assignments.id` is an opaque durable handle, **not** an authentication token or agent identity. The owner can recover it in any separately authenticated chat. The server verifies ownership through `review_sessions.user_id` for every read/issue.
- Assignment creation writes **zero** deliveries, checks, reports, `served` stats, or `requestId` values. Only a committed call to `issueFrozenReviewBatch` issues positions.
- A pending delivery is one with `signal_deliveries.is_reported=false`, even when all its checks are reported but project-context disclosures remain outstanding. Distributed reviews allow at most **one unreported delivery per assignment**; independent assignments can have one each. Sequential Free account-wide pending gate remains unchanged.
- The assignment range is immutable, monotonic and nonoverlapping: SQL trigger checks bounds/overlap with parent session row locked, the DB enforces unique session/slot and composite session/assignment delivery ownership. No work stealing, leases, process affinity or automatic skips.
- All positions must be issued and all deliveries completely reported before normal parent review completion. Early close/cancel with unresolved reporting is solely PR #138's domain.

## Backend API / integration seams

| Function | Signature / responsibilities |
| --- | --- |
| `createFrozenReviewSelection(input, userId, isPremium)` | Optional `parallelAgents`; session + assignment rows in **one** RR transaction. Calls `requireContributionCapability(tx,userId,'review:create-distributed')` **before** any review locks; retries the **whole transaction** after `40001`. Returns `assignments` containing slot/range/opaque handle only if distributed. Creation key replay returns the same stored handles. |
| `partitionReviewAssignments(total, parallelAgents)` | Pure deterministic quotient-and-remainder allocation; all positions `0..total-1` exactly once. |
| `issueFrozenReviewBatch(reviewSessionId,userId,idempotencyKey,agentAssignmentId?)` | One atomic claim/actual delivery/stats update; owner + assignment validation, parent-session then assignment lock, existing per-assignment report gate, immutable idempotent receipt replay. For distributed mode assignment ID required, for sequential prohibited. |
| `getReviewAssignmentProgress(reviewSessionId,userId)` | Owner-scoped totals `total, issued, reported, pending, notIssued`, `batchSize`, derived assignment status and `canIssueNext`. **No signal IDs/request IDs.** `assignments:[]` in sequential mode. Count `reported` by canonical checks and completion by `isReported` gate. |
| `getCurrentReviewAssignmentProgress(userId)` | Returns `{review:null}` when no open review, otherwise the above metadata. PR #139 owns the MCP name `get_current_review_session`. |
| `getPendingAssignmentChecks(reviewSessionId,userId,agentAssignmentId?)` | **Read-only** lookup of outstanding original `requestId` grouped with still-`served` check signal IDs; includes empty check arrays when disclosure is still incomplete. Never issues/reissues or increments statistics. PR #139 must hydrate complete authorized signal investigation content from catalog; it alone owns `get_pending_signals` response contracts. |

**Scope restrictions:** Do not register MCP tools, build copy/paste instructions or dashboards here; those belong to #139/#142. #138 owns start/next/report/close orchestration, including first sequential delivery and per-assignment distributed startup, and warning/restriction transition semantics. #135 restricts creation of **new** distributed sessions, but never restricts recovery or reporting of already-created assignments. No Premium bypass. In RR sessions, the owner row lock is acquired before review locks and the entire transaction is retried on `40001`.

## Migration and validation

1. Inspect the **existing populated DB** and apply prerequisite migrations, especially `migrateFrozenReviewSelection.sql` and `migrateContributionRestrictions.sql`. Never run `db:init:fresh` on populated data.
2. Run `psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateReviewAgentAssignments.sql`. It adds the table, constraints, safety trigger, optional delivery FK and indexes in a single transaction. Existing delivery rows retain `agent_assignment_id=NULL`; reports and statistics are not touched.
3. Run `npm run -w @iron-bro/db db:verify`. This checks the assignment table/constraints/trigger alongside existing schema. A second migration run deliberately fails rather than hiding schema drift.
4. New **disposable** fresh DBs use Drizzle `db:push` and then explicitly install `installReviewAssignmentGuards.sql`, alongside existing trigger installation; CI does so. The guarded PR-specific populated-DB smoke is `scripts/ci/test-review-assignment-upgrade.sh` and only runs under its expected GitHub Actions head/base.

Acceptance commands: `npm run app:build:dependencies`, `npm run code:check-types`, `npm run code:lint`, `npm run -w @iron-bro/server test:postgres`, `npm run -w @iron-bro/db db:verify`, and full CI/production build. Unit partition tests are in `reviewAssignments.test.ts`; real PostgreSQL owner/isolation/idempotency/independent delivery/partition tests are in `frozenReviewSelection.postgres.integration.ts`. Record **actual** CI outcomes in the PR before requesting review.
