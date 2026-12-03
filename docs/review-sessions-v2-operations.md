# Review Sessions v2 — integration, migration, privacy, CI

> Scope: PR #84. Do not deploy this migration or expose the owner dashboard until the full CI suite and migration rehearsal have passed.

## Domain and report identity

- Existing `review_sessions` were **deliveries**, not durable reviews. The forward migration **renames** that table to `signal_deliveries`; it does not copy, truncate, or regenerate identifiers. `review_checks.review_session_id` becomes `signal_delivery_id` with the existing foreign key preserved. **MCP `requestId` remains the old UUID**. Previously sent reports are not invalidated.
- New `review_sessions` represents one authenticated owner's lifecycle across many deliveries. Its `reviewSessionId` is **not** a `requestId`. An unknown, unauthorized, cancelled or completed UUID cannot create another review.
- New `review_profiles`, `private_signal_sets`, `private_signal_set_members`, `review_ci_tokens`, `review_web_login_codes`, and `review_web_sessions` are owner-scoped. Public curated `signal_sets` and their delivery counts remain separate.
- Review Profiles hold partial defaults. Scalars (`category`, `area`, `setId`, `size`) replace saved values. Each inline array is a **symmetric-difference toggle (XOR)** of its saved array; omit a facet to inherit; `[]` toggles nothing; `withheld` is a scalar disclosure sentinel, not an array member. The expanded `effectiveFilters` is included **only** when `reviewProfileId` and an explicit `projectContext` object are both supplied. Effective query and profile revision bind pagination cursors.
- Free flow: every issued batch still needs a complete report before another Free batch; a fully withheld report satisfies disclosure but does not count as a passed check. Premium may omit reporting.

## Manual forward migration: maintenance window required

File: `shared/db/drizzle/migrations/0000_review_sessions_forward.sql`. This is a **manual SQL migration**, not an automatically registered Drizzle journal entry. Do **not** assume `drizzle-kit push` executes this file. Do not run auto-migration against production before inspecting the explicit rename.

1. Quiesce all issuance/reporting writes. Back up the production database and test restoring the backup; keep a rollback point. Do not run this procedure while incompatible servers continue accepting requests.
2. Record pre-migration invariants (store results in a private operations log, without user-specific notes):
   ```sql
   SELECT COUNT(*) AS delivered FROM review_sessions;
   SELECT COUNT(*) AS checks FROM review_checks;
   SELECT COUNT(*) AS completed_deliveries FROM review_sessions WHERE is_reported;
   SELECT COALESCE(SUM(delivery_count),0) FROM signal_set_statistics;
   ```
3. Run exactly once, in maintenance mode: `psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f shared/db/drizzle/migrations/0000_review_sessions_forward.sql`. The script wraps its own transaction and locks the old tables.
4. Confirm equivalent counts and preserved completion/foreign-key integrity:
   ```sql
   SELECT COUNT(*) AS delivered FROM signal_deliveries;
   SELECT COUNT(*) AS checks FROM review_checks;
   SELECT COUNT(*) AS completed_deliveries FROM signal_deliveries WHERE is_reported;
   SELECT COUNT(*) AS missing_fk FROM review_checks c
     LEFT JOIN signal_deliveries d ON d.id = c.signal_delivery_id
     WHERE d.id IS NULL;
   SELECT COUNT(*) AS migrated_legacy_links FROM signal_deliveries
     WHERE review_session_id IS NOT NULL;
   SELECT COALESCE(SUM(delivery_count),0) FROM signal_set_statistics;
   ```
   `missing_fk` and `migrated_legacy_links` must be zero; other counts match step 2. All old deliveries intentionally have `review_session_id IS NULL`.
5. Roll out matching API, MCP, and web builds, smoke-test historical `report(requestId)`, public catalog/set analytics, Free report gate, Premium retrieval and owner auth. Resume writes only once all instances run the compatible version.

Rollback **cannot simply rename the new `review_sessions` table** if logical reviews have already been created. First quiesce writes; prefer restoring the verified pre-migration backup. Any destructive rollback of newly created reviews/profiles must be an explicit data-loss decision. Do not silently discard modern sessions.

## Browser and sharing threat model

- Public `get_sets` and public catalogs expose **no private set membership or owner profiles**. Private sets contain only already-published signal IDs; use is Premium-only, read after downgrade remains owner-private.
- The protected dashboard starts with an authenticated MCP `create_web_login_code` call. Enter its 256-bit single-use, 10-minute code in the HTTPS `/reviews/login` form. Never place codes in URL parameters or logs. The Next.js same-origin endpoint exchanges it for an isolated 7-day `HttpOnly`, `SameSite=Lax`, secure-in-production cookie. The browser never receives the server's `IRON_BRO_INTERNAL_API_KEY` or a caller-selected user ID; browser API requests are server-proxied.
- Free reviews are created with unlisted share capability paths; Premium reviews start private. A review created under Premium never becomes public through downgrade. Explicit share enable/rotate/disable uses a fresh random capability, stores only SHA-256 and invalidates old links. The public response contains aggregated numbers only, with no account identity, notes, project stack, profile, set membership, company or repo material, and carries `Cache-Control: no-store` and `noindex`.
- Keep MCP login codes, one-time share links, and CI tokens out of committed source, console logs and prompt/report text.

## Metric semantics and CI integration

`observed-v1` score = 100 × inspected `not-found` checks / (inspected `not-found` + `suspected` checks). Zero denominator yields **null**, never 100. It is an **observed check pass rate**, not an assertion about entire repositories or uninspected files. Distinguish coverage, completion, withheld, skipped, pending, not-applicable and human-confirmed outcomes.

From an authenticated MCP account call `create_review_ci_token({reviewSessionId, expiresInDays})`, store the one-time `ibci_...` in **CI secret storage**. It authorizes only `GET /api/reviews/{reviewSessionId}/results`. It can be revoked by `revoke_review_ci_token({tokenId})`, expires by default after 30 days, and never gives write or other review access.

Opt-in GitHub Actions example (caller chooses thresholds):
```yaml
- name: Evaluate Iron Bro observed review
  env:
    IRON_BRO_REVIEW_API_URL: ${{ vars.IRON_BRO_REVIEW_API_URL }}
    IRON_BRO_REVIEW_ID: ${{ vars.IRON_BRO_REVIEW_ID }}
    IRON_BRO_CI_TOKEN: ${{ secrets.IRON_BRO_CI_TOKEN }}
    IRON_BRO_MIN_OBSERVED_SCORE: '85'
    IRON_BRO_MIN_CHECKED_COVERAGE: '0.7'
    IRON_BRO_REQUIRE_NO_PENDING: 'true'
  run: node scripts/ci/check-review-results.mjs
```
This opt-in script fails on incomplete/unscored reviews by default (set `IRON_BRO_ALLOW_UNSCORED=true` if deliberately allowed), unsupported metric versions or unavailable endpoints, and never logs bearer values. The script does **not** run automatically in CI of this repository and does **not** establish universal pass/fail policy.

## Manual acceptance tests

- Reuse a pre-migration `requestId`, submit a partial report, finish all six context facets + company + checks, verify Free unlocks next batch. No historical ID change.
- Start Free `get_review_signals(reviewSessionId:"new")`; fetch and report batch; resume existing UUID; finalize; ensure subsequent delivery and report reject.
- Create Premium Review Profile; request scalar override, XOR toggles including removing existing saved values, omitted facets, `[]`, `withheld`; verify GET did not change its revision. Verify owner vs other-owner and downgrade behavior.
- Sample all four modes; verify candidate eligibility, no duplicates in non-regression, distinct fallback metadata and no issuance on exhausted sample.
- Create, edit and delete a private set; try unauthorized UUID; verify public `get_sets` unchanged.
- Complete with all outcomes withheld; score null; compare against a mixed inspected/suspected session; confirm CI policy can handle incomplete/no-score and accepts only a review-scoped nonexpired token.
- Rotate/revoke unlisted link, verify old link fails; verify public response excludes user/company/notes/source/repository metadata. Verify one-time browser login code, logout and expired session.
