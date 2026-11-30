# Knowledge capture conventions

This catalog preserves **proposed** engineering anti-patterns from the discussion. It is not a runtime schema or a verified inventory of production incidents.

- File: `antipatterns/<primary-category>/<category-ID>.md`. Keep both `id` and earlier `legacyId` unchanged, even if future category tags change.
- Required: `name`, compact `summary`, a distinct **Problem**, **Consequences**, **Detection**, **Remediation**, and **Exceptions** when meaningful.
- **Description** may be omitted if it would merely repeat summary/problem. Never write content just to fill headings.
- `Detection` includes both how to check and what qualifies as an issue. Confirm the condition before reporting a defect; do not infer problems from syntax alone.
- Optional: `categories`, `applicability` for specific languages/frameworks/tooling, `source: human|ai`, `basis: theoretical|real-world-observed|literature-derived`, and a short **Conversation context** to preserve actual examples. Omit unknowns.
- `source` is original proposer; `basis` is the available support. AI proposals are not empirical observations. Later human corroboration does not change original proposer.
- Substantive guidance not traceable to a precise quotation is **editorial reasoning based on a candidate**; it must not be claimed as verified discussion fact.
- No per-pattern `status`, `detectionMethods`, `relatedPatterns`, confidence scores, review metrics or analytics. These were out of scope of the user's knowledge-preservation request.
- Do not include confidential repository code, personal identifiers, invented citations or claims of external validation.

Product and future-work ideas remain in [../PROJECT-NOTES.md](../PROJECT-NOTES.md), outside the anti-pattern entries. Editorial reviews and structural changes can be tracked through GitHub PR history rather than retaining redundant stage reports in source.
