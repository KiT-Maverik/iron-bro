# Engineering review signals — provisional catalog

**215 candidate signals** organized into 14 category directories on this branch (the previous 181 plus 34 article-derived candidates). IDs and legacy `AP-xxx` mapping are stable. This is conversation preservation, not an independently tested rule set.

## How to interpret a candidate

A catalog match is **a lead for investigation, not a confirmed defect**. Review the actual code, project constraints, intended architecture and documented trade-offs. Some seemingly problematic practices are deliberate and appropriate. An AI reviewer may identify relevant evidence and explain possible consequences or alternatives, but **the user owns the final decision to change or retain the implementation**. Do not auto-fix from a match alone.

**Overlap is not automatically duplication.** Preserve a broad pattern and a narrower domain-specific instance when they offer meaningfully different review scopes or checks. For example, AR-015 concerns independent sources of truth generally, while TY-004 addresses separately maintained TypeScript types and runtime schemas. Likewise, TL-002 identifies fragile file enumeration in tooling, while TE-005 checks for actual gaps in test discovery. The same underlying repository defect should not be reported twice without separately actionable evidence.

For complex agent tasks, GH-003 concerns persistent progress and stage checklists in the canonical PR/issue; SK-013 concerns whether another session can continue from available context; CX-007 concerns material information lost from an existing handoff. A sufficiently informative PR checklist may satisfy both GH-003 and SK-013 with **no extra handoff document**.

## Record conventions

- Name, compact `summary` and stable IDs appear in a brief YAML header.
- The body records a **Problem**, **Consequences**, **Detection**, **Remediation**, and **Exceptions**. **Description** is included only when it adds context not already captured by summary and problem.
- **Detection** is one field incorporating both investigation procedure and criteria. There is no separate mandatory detection-method field.
- Category values must belong to the current curated `signalConstraints.categories` taxonomy (for example `ai-engineering`, `api`, `data-engineering`, `database`, `mobile`, `security`, `testing` and `tooling`). Legacy directory names such as `context`, `skills` and `mcp` are not category enum values. Technology and architecture applicability are independent facets; an omitted facet is unclassified, not universal. Use explicit `agnostic` only when justified.
- `source: human | ai` uses the **user's attribution rule**: a human-raised idea or an assistant suggestion explicitly recognized by the user from real experience is `human`; other assistant proposals are `ai`. `basis` independently records observed or theoretical support, and does not certify the finding. Never infer statistics or attach private personal details.
- For publication-linked Markdown records, also maintain structured YAML `supportingPublications` entries (`title` and HTTP(S) `link`) and an explicit `reporter` attribution decision (`null` if no named, consenting discoverer is provided). The `source` field denotes the idea's human/AI origin; it is not the reporter's identity. Attribution notes in the body must distinguish publication authors/employers from verified company incidents.
- A record can intentionally lack an optional applicability field. No `status`, `relatedPatterns`, external review telemetry, rankings, API contracts or editorial approval flags are needed to preserve the conversation.

See [the authoring guide](KNOWLEDGE-CONTRACT.md) and [project notes](../PROJECT-NOTES.md). The Git history/PR preserves the original enrichment-stage reports and earlier drafts.

## Research-origin collections

- [Corporate articles](corporate-articles/README.md) contains 34 literature-derived review candidates, with separate records for author employment and whether the incident actually occurred in an employer project. An author's employment alone must never be converted into a company-attributed finding.
