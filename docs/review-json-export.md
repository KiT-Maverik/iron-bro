# Closed review JSON export (format v1)

Scope: child PR #240. No database migration or schema changes are required; all data is
projected read-only from the existing review session, check, delivery, statistics,
and immutable issued revision tables. No prior migration may be skipped: apply
the already-integrated #234–#238 migrations in their documented order before deploying.

## Surfaces

- MCP: `get_review_session_results({reviewSessionId,page?,pageSize?})`. Only the
  authenticated owner's **completed** or **cancelled** review is readable. Pages
  are 1-indexed (default 1); pageSize defaults to 50, maximum 200. No
  issuance/report/statistics mutations.
- Browser: a closed review's **Export JSON** link downloads from the authenticated
  owner-only API. The proxy forwards the payload without parsing it. Headers
  disable caching, indexing and MIME sniffing, with a UUID-only attachment name.
- `/reviews/viewer`: sign-in is required for page delivery; selected/pasted JSON
  is then parsed and validated entirely in the browser, with no file-content
  requests, storage, server-side parsing or content telemetry. The backend may be
  unavailable after initial load. The viewer reuses `ReviewStats`.

## Contract and semantics

`format: "ironbro.review", version: 1` is independent of current MCP schemas.
It includes `generatedAt`, `scorePolicyVersion`, closed lifecycle summary
and complete check rows (issued signal/revision IDs and version, delivery ordinal,
statuses, findings, verdicts, proposal, fix status, signal feedback,
human validation, and UTC outcome dates). No owner IDs, source-code snippets,
free-form notes, project/repository metadata, tokens or authorization material.

An issued revision must resolve to an immutable snapshot. Legacy null revision
means **unknown historical source** and is never silently replaced with revision
1 or the latest catalog text. Cancelled checks may remain pending; skipped and
withheld always remain separate from inspected no-issue findings. The existing
observed-v1 score/coverage calculation is reproduced from all check rows; exports
whose claimed summary disagrees with the rows are rejected, not trusted.

The v1 parser explicitly rejects unknown versions. Future version support must
supply an isolated, tested compatibility adapter rather than silently changing
v1 meaning. The maximum is 20,000 issued check rows and 8 MiB of encoded JSON.
Oversized reviews fail with an explicit 413; do not silently truncate exports.
The maximum also bounds one server-side results projection (pagination slices it
after owner authorization). The current implementation is not intended for
larger-than-limit sessions; a future cursor/streaming format will be needed.

## Risks and verification

- Users must download before the future #241 anonymization action; the backend
  must return non-enumerating 404 after removal, and retained offline files remain
  the owner's responsibility. Server backups/PITR may retain deleted data until
  their independent retention windows end. Never claim instant purge of backups.
- The viewer never embeds URLs or HTML from JSON. Use React text escaping, no
  dynamic remote assets, and a 50-row table page for accessible large reviews.
- Verify against a populated PostgreSQL fixture with repeated signals, completed
  and cancelled reviews, owner/foreign access, legacy null revisions and pending
  checks. Check that no query modifies counters and that offline totals match.
- Integration PR #233 must reconcile export-before-delete with #241 and run
  both fresh and populated migration/DB suites on its final integrated HEAD.

## Permanent v1 schema + browser acceptance

The v1 on-disk summary is defined explicitly by `ReviewExport_V1_Review_Schema`.
Never extend it from `ReviewSessionSummary_Schema` or current MCP/DB types.
The committed `shared/contracts/api/fixtures/ironbro-review-v1.json` is a
golden archived document: future code must keep it readable unchanged.
A new score policy or export field shape requires an explicit v2 schema and
version dispatch/adapter while keeping v1 validation intact.

CI's Production Quality Gate also launches the actual authenticated Next.js
`/reviews/viewer` page in headless Chromium. A disposable mock backend is
used only to authorize the initial server-side page request, and is then
shut down. The test spies on browser requests and asserts that pasted/file
JSON never leaves the browser; it tests XSS rejection, unsupported version,
invalid payload, 8 MiB file/paste limits, labels, table semantics and keyboard
pagination. Playwright is installed at an exact version in a disposable
runner directory and launches the GitHub runner's preinstalled Chrome; no
bundled browser installation is attempted. The application lockfile and deployed
packages remain unchanged.

## Results API pagination versus v1 export

`get_review_session_results` is not capped at 20,000 checks. It executes an
independent SQL `COUNT(*)` on issued checks and a bounded `LIMIT/OFFSET` page
query. The delivery ordinal is a stable SQL `dense_rank` of
`(delivery.created_at, delivery.id)`, preserving the exact export ordering
across page boundaries, even when a delivery spans more than one page.
Page size is 1–200 checks; no results read increments served or review counts.

The **complete** `ironbro.review` v1 export intentionally retains its 20,000
checks and 8 MiB limits. Reviews above this limit remain readable through
MCP pages, but require a future explicitly versioned streaming export to
download the full archive. The two operations must never share the export cap.

## DATE-only UTC facts after #241

New exports use `ironbro.review` **version 2**. Check rows contain `servedOn`, `checkedOn`, and `reportedOn` as `YYYY-MM-DD` UTC dates (null when not applicable); they do **not** contain precise occurrence times. The paginated MCP results endpoint has the same day-only fields. Do not turn these into artificial midnight event timestamps.

The immutable v1 schema and committed `ironbro-review-v1.json` remain supported for historical files. The offline viewer validates both versions, recomputes statistics locally and sends no export contents to the backend. All newly generated downloads use v2.
