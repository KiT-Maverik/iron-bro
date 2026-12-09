# Closed review JSON export

The offline export uses one strict unversioned `ironbro.review` JSON contract. No prelaunch v1/v2 archives are supported or produced; no version adapters, fallback timestamps, or migration aliases exist.

## Contract

- `format: "ironbro.review"`, `generatedAt`, `scorePolicyVersion`, one closed review summary, and complete per-check outcomes.
- Check dates are UTC calendar days (`servedOn`, `checkedOn`, `reportedOn`), not fabricated event timestamps.
- No account identifiers, source code, free-form notes, repository metadata, secrets, or private project context.
- Strict schema validation rejects unknown fields, including the former `version` property, and recomputes all declared summary metrics from individual checks.
- `scorePolicyVersion: "observed-v1"` is the name of the scoring formula, **not** an export-format version.

## Surfaces and limits

- MCP `get_review_session_results({reviewSessionId,page?,pageSize?})` returns read-only owner-scoped paginated results for completed or cancelled reviews. Default page size 50, maximum 200.
- The owner-only browser export downloads the complete JSON with no-store and secure attachment headers. Limit: 20,000 check rows and 8 MiB; larger reviews remain pageable through the MCP endpoint.
- `/reviews/viewer` validates locally in the browser after initial authenticated page delivery. The JSON file is never transmitted or saved by the viewer, and the viewer can continue working if the backend goes offline.
- The offline viewer performs no HTML rendering from user data and uses 50-row keyboard-accessible pagination. Real Chromium CI tests network isolation, XSS rejection, validation, file size, and pagination.

## Privacy and lifecycle

Export is available only once a review is closed. Download before anonymization; after anonymization the backend must reject owner access without reconstructing historical data. Published revision metadata is always the actual issued revision. Never substitute a later mutable catalog revision for unavailable historical text.

The source of truth for this contract is `shared/contracts/api/reviewExport.ts`. The golden test archive is `shared/contracts/api/fixtures/ironbro-review.json`.
