# Knowledge capture conventions

This catalog preserves **proposed** engineering review signals from the discussion. It is not a runtime schema or a verified inventory of production incidents.

**Interpretation contract:** Every candidate is a prompt to investigate, not a prohibition or confirmed finding. A matching design choice may be intentionally accepted for this project's requirements, constraints or economics. The reviewer should explain evidence, risk, alternatives and valid exceptions without requiring an automatic fix. **The user has final responsibility for deciding whether to change or keep the implementation.**

Distinct category-specific entries can legitimately share a general mechanism when their conditions, evidence or fixes differ. Conversely, do not issue multiple findings for the same underlying defect merely because two catalog entries match.

## Code-review evidence gate

A **signal describes a recurring questionable engineering decision that is inspectable in source code or repository-visible implementation artifacts** (configuration, schemas, tool contracts, scripts, deployment definitions, test design or agent orchestration). It is **not** an instance-specific incident, an observed model mistake, a vendor limitation in isolation or a generic assertion that an AI response can be wrong.

Before admitting a new signal, identify:

- **Code evidence:** the exact construct, missing contract or boundary to inspect and what would qualify as a suspicious design decision. Tests, traces and reproduced failures may corroborate a candidate but cannot replace a code-level cause.
- **Causal mechanism:** why that decision can produce a material and recurring risk for this class of systems; distinguish the design issue from any illustrative runtime symptom.
- **Context gate:** the project conditions under which the finding is actionable and legitimate exceptions, including equivalent safeguards supplied by frameworks, infrastructure or provider APIs.
- **Remediation:** a practical class of engineering change that addresses the mechanism, not merely an instruction to fix a failing request or add one test case.
- **Catalog overlap:** search for a canonical existing signal; if the root cause, investigation and fix collapse to one finding, enrich that record with supporting publications instead of introducing another ID.

If a reviewer can only say “the model returned the wrong result,” “this provider once failed,” or “this request errored,” without locating a repeatable implementation choice, treat it as a **product bug or an unverified hypothesis**, not an Iron Bro signal. If the necessary code or configuration is unavailable, report the evidence gap rather than assuming the issue exists. Provider guidance informs the investigation but is not a universal requirement.

- File: `signals/<primary-category>/<category-ID>.md`. Preserve stable `id` values and any existing `legacyId` values when records are moved or revised. Do not invent a legacy ID for new records.
- Required: `name`, compact `summary`, a distinct **Problem**, **Consequences**, **Detection**, **Remediation**, and **Exceptions** when meaningful.
- **Description** may be omitted if it would merely repeat summary/problem. Never write content just to fill headings.
- `Detection` includes both how to check and what qualifies as an issue. Confirm the condition before reporting a defect; do not infer problems from syntax alone.
- Optional: `categories`, `applicability` for specific languages/frameworks/tooling, `source: human|ai`, `basis: theoretical|real-world-observed|literature-derived`, and a short **Conversation context** to preserve actual examples. Omit unknowns.
- Applicability facets are independent of review categories and of one another. `architectureStyles`, `languages` and `frameworks` may be explicitly `agnostic`, or use applicable values from the current schema; an omitted facet means not yet classified, not confirmed universal applicability. Do not add unsupported technology tags merely because an example uses them. The canonical category and facet choices are maintained in `shared/db/src/constants/signal.constraints.ts`; a directory name (for example `signals/mcp/`, `signals/context/` or `signals/skills/`) is not automatically a valid `categories` value.
- `source` is a **binary attribution defined by the user**: `human` for ideas the user introduced **or for AI suggestions the user explicitly recognized from personal engineering experience**; `ai` for the assistant's other proposals. This is not a verbatim first-speaker record. 
- `basis` independently describes support: `real-world-observed` only for an experience the user actually reported, `theoretical` for unverified proposals, and omitted when the basis is unclear. Human attribution does not imply verified evidence.
- Substantive guidance not traceable to a precise quotation is **editorial reasoning based on a candidate**; it must not be claimed as verified discussion fact.
- No per-pattern `status`, `detectionMethods`, `relatedPatterns`, confidence scores, review metrics or analytics. These were out of scope of the user's knowledge-preservation request.
- Do not include confidential repository code, personal identifiers, invented citations or claims of external validation.

Product and future-work ideas remain in [../PROJECT-NOTES.md](../PROJECT-NOTES.md), outside the anti-pattern entries. Editorial reviews and structural changes can be tracked through GitHub PR history rather than retaining redundant stage reports in source.
