# Knowledge capture conventions

This catalog preserves **proposed** engineering review signals from the discussion. It is not a runtime schema or a verified inventory of production incidents.

**Interpretation contract:** Every candidate is a prompt to investigate, not a prohibition or confirmed finding. A matching design choice may be intentionally accepted for this project's requirements, constraints or economics. The reviewer should explain evidence, risk, alternatives and valid exceptions without requiring an automatic fix. **The user has final responsibility for deciding whether to change or keep the implementation.**

Distinct category-specific entries can legitimately share a general mechanism when their conditions, evidence or fixes differ. Conversely, do not issue multiple findings for the same underlying defect merely because two catalog entries match.

- File: `signals/<primary-category>/<category-ID>.md`. Preserve stable `id` values and any existing `legacyId` values when records are moved or revised. Do not invent a legacy ID for new records.
- Required: `name`, compact `summary`, a distinct **Problem**, **Consequences**, **Detection**, **Remediation**, and **Exceptions** when meaningful.
- **Description** may be omitted if it would merely repeat summary/problem. Never write content just to fill headings.
- `Detection` includes both how to check and what qualifies as an issue. Confirm the condition before reporting a defect; do not infer problems from syntax alone.
- Optional: `categories`, `applicability` for specific languages/frameworks/tooling, `source: human|ai`, `basis: theoretical|real-world-observed|literature-derived`, and a short **Conversation context** to preserve actual examples. Omit unknowns.
- Applicability facets are independent of review categories and of one another. `languages` and `frameworks` may each be explicitly agnostic, or list applicable technologies. An omitted facet means not yet classified, not confirmed universal applicability. The proposed explicit agnostic representation and filtering semantics should be settled before catalog-wide metadata migration; do not add unsupported technology tags based solely on examples.
- `source` is a **binary attribution defined by the user**: `human` for ideas the user introduced **or for AI suggestions the user explicitly recognized from personal engineering experience**; `ai` for the assistant's other proposals. This is not a verbatim first-speaker record. 
- `basis` independently describes support: `real-world-observed` only for an experience the user actually reported, `theoretical` for unverified proposals, and omitted when the basis is unclear. Human attribution does not imply verified evidence.
- Substantive guidance not traceable to a precise quotation is **editorial reasoning based on a candidate**; it must not be claimed as verified discussion fact.
- No per-pattern `status`, `detectionMethods`, `relatedPatterns`, confidence scores, review metrics or analytics. These were out of scope of the user's knowledge-preservation request.
- Do not include confidential repository code, personal identifiers, invented citations or claims of external validation.

Product and future-work ideas remain in [../PROJECT-NOTES.md](../PROJECT-NOTES.md), outside the anti-pattern entries. Editorial reviews and structural changes can be tracked through GitHub PR history rather than retaining redundant stage reports in source.
