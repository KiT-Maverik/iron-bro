# Engineering review signals — provisional catalog

**247 candidate signals** organized into 16 review-category directories and an additional SQL Antipatterns source group. IDs and legacy `AP-xxx` mapping are stable. This is conversation preservation, not an independently tested rule set.

## How to interpret a candidate

A catalog match is **a lead for investigation, not a confirmed defect**. Review the actual code, project constraints, intended architecture and documented trade-offs. Some seemingly problematic practices are deliberate and appropriate. An AI reviewer may identify relevant evidence and explain possible consequences or alternatives, but **the user owns the final decision to change or retain the implementation**. Do not auto-fix from a match alone.

**Overlap is not automatically duplication.** Preserve a broad pattern and a narrower domain-specific instance when they offer meaningfully different review scopes or checks. For example, AR-015 concerns independent sources of truth generally, while TY-004 addresses separately maintained TypeScript types and runtime schemas. Likewise, TL-002 identifies fragile file enumeration in tooling, while TE-005 checks for actual gaps in test discovery. The same underlying repository defect should not be reported twice without separately actionable evidence.

For complex agent tasks, GH-003 concerns persistent progress and stage checklists in the canonical PR/issue; SK-013 concerns whether another session can continue from available context; CX-007 concerns material information lost from an existing handoff. A sufficiently informative PR checklist may satisfy both GH-003 and SK-013 with **no extra handoff document**.

## Record conventions

- Name, compact `summary` and stable IDs appear in a brief YAML header.
- The body records a **Problem**, **Consequences**, **Detection**, **Remediation**, and **Exceptions**. **Description** is included only when it adds context not already captured by summary and problem.
- **Detection** is one field incorporating both investigation procedure and criteria. There is no separate mandatory detection-method field.
- Extra category tags and explicit language/framework/tool facets are for finding relevant rules; absence of a technology facet is not a finding about that technology.
- `source: human | ai` uses the **user's attribution rule**: a human-raised idea or an assistant suggestion explicitly recognized by the user from real experience is `human`; other assistant proposals are `ai`. `basis` independently records observed or theoretical support, and does not certify the finding. Never infer statistics or attach private personal details.
- A record can intentionally lack an optional field. No `status`, `relatedPatterns`, external review telemetry, rankings, API contracts or editorial approval flags are needed to preserve the conversation.

See [the authoring guide](KNOWLEDGE-CONTRACT.md) and [project notes](../PROJECT-NOTES.md). The Git history/PR preserves the original enrichment-stage reports and earlier drafts.

## Database, backend and API source review (December 2026)

The literature-derived extension adds **DB-001–DB-013**, **BE-001–BE-008**, **API-001–API-012** and **SE-019–SE-022**. Existing entries **SE-002**, **SE-010**, **SE-011**, **SE-012**, **SE-013**, **SE-014**, **SE-015**, **SE-016**, **SE-017** and **AR-014** have been enriched without renumbering. The bibliography contains the exact changed-file inventory, OWASP coverage map and remaining source-audit gaps. See [the source review and attribution index](../docs/research/database-backend-api-publications.md) for all reviewed publications and source-to-signal mapping. Each entry is an investigation prompt, not a claim of confirmed defective code or AI authorship.

## SQL Antipatterns source review

See [the sequential chapter audit](sql-antipatterns/README.md) for new SQLA records and publication enrichment of existing DB, architecture, security, documentation and testing signals. Counts refer to this branch snapshot; reconcile with the moving parent PR #42 before merge.
