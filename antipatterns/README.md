# AI anti-patterns — provisional catalog

**177 candidate concepts** organized into 13 category directories. IDs and legacy `AP-xxx` mapping are stable. This is conversation preservation, not an independently tested rule set.

## Record conventions

- Name, compact `summary` and stable IDs appear in a brief YAML header.
- The body records a **Problem**, **Consequences**, **Detection**, **Remediation**, and **Exceptions**. **Description** is included only when it adds context not already captured by summary and problem.
- **Detection** is one field incorporating both investigation procedure and criteria. There is no separate mandatory detection-method field.
- Extra category tags and explicit language/framework/tool facets are for finding relevant rules; absence of a technology facet is not a finding about that technology.
- `source: human | ai` uses the **user's attribution rule**: a human-raised idea or an assistant suggestion explicitly recognized by the user from real experience is `human`; other assistant proposals are `ai`. `basis` independently records observed or theoretical support, and does not certify the finding. Never infer statistics or attach private personal details.
- A record can intentionally lack an optional field. No `status`, `relatedPatterns`, external review telemetry, rankings, API contracts or editorial approval flags are needed to preserve the conversation.

See [the authoring guide](KNOWLEDGE-CONTRACT.md) and [project notes](../PROJECT-NOTES.md). The Git history/PR preserves the original enrichment-stage reports and earlier drafts.
