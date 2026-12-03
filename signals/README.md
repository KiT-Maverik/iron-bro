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
- Future DB records require a single `category` from `signalConstraints.category.enum` and a nonempty `areas` array from `signalConstraints.areas.items.enum`; legacy Markdown entries have not yet been reclassified. A folder such as `context`, `skills` or `mcp` is not a category. Agents must report a genuine taxonomy mismatch and suggest a new entry instead of forcing a classification. Languages, frameworks and architecture styles remain independent facets.
- `source: human | ai` uses the **user's attribution rule**: a human-raised idea or an assistant suggestion explicitly recognized by the user from real experience is `human`; other assistant proposals are `ai`. `basis` independently records observed or theoretical support, and does not certify the finding. Never infer statistics or attach private personal details.
- For publication-linked records, maintain structured `supportingPublications` (`title`, `link`) alongside source attribution, and an explicit `reporter` decision (`null` when no consenting reporter is known). Publication authorship is not evidence of an incident at the author's employer.
- A record can intentionally lack an optional field. No `status`, `relatedPatterns`, external review telemetry, rankings, API contracts or editorial approval flags are needed to preserve the conversation.

The [AI engineering catalog](ai-engineering/README.md) curates provider-backed signals for autonomous agents, RAG, memory, tool use, evaluation and their trust boundaries. Its research index maps signals to provider publications.

See [the authoring guide](KNOWLEDGE-CONTRACT.md) and [project notes](../PROJECT-NOTES.md). The Git history/PR preserves the original enrichment-stage reports and earlier drafts.

## Database, backend and API source review (December 2026)

The literature-derived extension adds **DB-001–DB-013**, **BE-001–BE-014**, **API-001–API-037** and **SE-019–SE-024**. Ten pre-existing entries **SE-002**, **SE-010**, **SE-011**, **SE-012**, **SE-013**, **SE-014**, **SE-015**, **SE-016**, **SE-017** and **AR-014** were enriched without renumbering. Two new entries in this PR, **API-004** and **API-006**, also received additional supporting sources. The bibliography contains the exact changed-file inventory, OWASP coverage map and remaining source-audit gaps. See [the source review and attribution index](../docs/research/database-backend-api-publications.md) for all reviewed publications and source-to-signal mapping. Each entry is an investigation prompt, not a claim of confirmed defective code or AI authorship.

The Zalando event-guideline pass additionally covers **event-driven backend** signals BE-009–BE-013 and SE-023, distinguishing delivery retries, ordering, partitioning, schema compatibility and data minimization from unrelated HTTP rules.

SE-024 was user-raised and documents account enumeration through failed authentication/recovery response discrepancies. API-013–API-016 extend Google AIP correctness coverage, while API-017 checks cross-principal API cache isolation; each links relevant primary material.

The latest Google AIP/Zalando pass adds **API-018–API-024** and **BE-014** for partial cross-collection reads, destructive filters, input presence, resource expiration, extensible enums, representation cost, batch atomicity and transaction retries. Existing retry/batch/throttling/cache/compatibility signals received further documentation and diagnostic checks. See the bibliography for the exact 56-source map and coverage limitations.

The fourth literature review added **API-025–API-032** for temporal, unit, Unicode, state lifecycle, reconciliation, policy preview, financial precision and implementation/contract mismatches. Supporting publications were added to SE-013, DB-012 and API-024; the cumulative bibliography tracks **69 distinct cited sources**.

The fifth source pass adds **API-033–API-037**: unsafe side effects of safe HTTP methods, JSON duplicate-key parsing discrepancies, URL path canonicalization across trust boundaries, loss of unknown fields on full-replacement updates, and mutable remote OpenAPI references. Google AIP-122/136 and RFC 8259/9110 support the new and related signals. The research bibliography tracks **69 distinct cited sources**; the full source catalogs are not yet claimed to be exhausted.

## SQL Antipatterns source review

See [the sequential chapter audit](sql-antipatterns/README.md) for 29 new SQLA signals and source-specific enrichment of existing database, architecture, security, documentation, and testing signals. These new signals were independently reviewed for diagnostic precision, context-sensitive exceptions and semantic overlap. The catalog includes these SQLA signals alongside the primary-category records.

## Research-origin collections

- [Corporate articles](corporate-articles/README.md) contains 34 publication-derived signals, with explicit author/employer and incident-scope attribution. Employment alone is not evidence of a corporate production defect.
