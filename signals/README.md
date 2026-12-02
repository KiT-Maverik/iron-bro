# Engineering review signals — provisional catalog

Proposed review signals are organized by primary-category directories. Counts vary across branches and concurrent content PRs. Existing stable IDs and legacy `AP-xxx` mappings are preserved; newer signals may have no legacy mapping. This is conversation preservation, not an independently tested rule set.

## How to interpret a candidate

A catalog match is **a lead for investigation, not a confirmed defect**. It must point to a questionable decision observable in code or implementation artifacts; one-off AI errors and vendor-specific incidents do not qualify without a generalizable code-level mechanism. Review the actual code, project constraints, intended architecture and documented trade-offs. Some seemingly problematic practices are deliberate and appropriate. An AI reviewer may identify relevant evidence and explain possible consequences or alternatives, but **the user owns the final decision to change or retain the implementation**. Do not auto-fix from a match alone.

**Overlap is not automatically duplication.** Preserve a broad pattern and a narrower domain-specific instance when they offer meaningfully different review scopes or checks. For example, AR-015 concerns independent sources of truth generally, while TY-004 addresses separately maintained TypeScript types and runtime schemas. Likewise, TL-002 identifies fragile file enumeration in tooling, while TE-005 checks for actual gaps in test discovery. The same underlying repository defect should not be reported twice without separately actionable evidence.

For complex agent tasks, GH-003 concerns persistent progress and stage checklists in the canonical PR/issue; SK-013 concerns whether another session can continue from available context; CX-007 concerns material information lost from an existing handoff. A sufficiently informative PR checklist may satisfy both GH-003 and SK-013 with **no extra handoff document**.

## Record conventions

- Name, compact `summary` and stable IDs appear in a brief YAML header.
- The body records a **Problem**, **Consequences**, **Detection**, **Remediation**, and **Exceptions**. **Description** is included only when it adds context not already captured by summary and problem.
- **Detection** is one field incorporating both investigation procedure and criteria. There is no separate mandatory detection-method field.
- Extra category tags and explicit language/framework/tool facets are for finding relevant rules; absence of a technology facet is not a finding about that technology.
- `source: human | ai` uses the **user's attribution rule**: a human-raised idea or an assistant suggestion explicitly recognized by the user from real experience is `human`; other assistant proposals are `ai`. `basis` independently records observed or theoretical support, and does not certify the finding. Never infer statistics or attach private personal details.
- A record can intentionally lack an optional field. No `status`, `relatedPatterns`, external review telemetry, rankings, API contracts or editorial approval flags are needed to preserve the conversation.

The [AI engineering catalog](ai-engineering/README.md) curates provider-backed signals for autonomous agents, RAG, memory, tool use, evaluation and their trust boundaries. Its research index maps signals to provider publications.

See [the authoring guide](KNOWLEDGE-CONTRACT.md) and [project notes](../PROJECT-NOTES.md). The Git history/PR preserves the original enrichment-stage reports and earlier drafts.
