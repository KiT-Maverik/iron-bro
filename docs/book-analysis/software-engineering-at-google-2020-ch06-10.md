# Software Engineering at Google (2020) — Batch 2: Chapters 6–10

**Consolidation status:** This five-chapter batch has been integrated into the single parent Draft PR #58. Historical references below to a separate open child or a pending integration describe the state when the batch was authored. Full CI checks and final independent editorial review remain outstanding; parent #58 is not merged into `master`.

**Source:** Titus Winters, Tom Manshreck, and Hyrum Wright (curators), _Software Engineering at Google: Lessons Learned from Programming Over Time_ (O'Reilly, first edition, 2020). Publisher: https://oreil.ly/software-engineering-at-google. Analyzed from the complete PDF supplied by the user. References use the book's printed chapter and section titles; this report paraphrases findings and does not reproduce the text.

**Parent:** #58; **previous child:** #59 (chapters 1–5, separate open draft). **Current child:** chapters 6–10, separate proposed changes; do not merge without explicit approval. This document is kept in a separate file to avoid overwriting batch 1's unmerged analysis document.

## Chapter-by-chapter coverage

| Chapter                               | Status                                                         | Book-based analysis and catalog outcome                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ------------------------------------- | -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 6. Leading at Scale                   | **Analyzed — 0 signals**                                       | "Always Be Deciding," "Always Be Leaving," "Always Be Scaling" concern leadership judgment, staffing, delegation and personal time. Organizational boundaries might inspire an architecture review, but no independently inspectable code defect can be inferred from these recommendations.                                                                                                                                                                                                                                                                                                                                                        |
| 7. Measuring Engineering Productivity | **Analyzed — 1 new**                                           | **SEG-003**: metrics must represent the population and goal they purport to measure. "Selecting Meaningful Metrics with Goals and Signals" and "Using Data to Validate Metrics" describe the difference between a desired signal and an imperfect proxy, including a build-latency metric contaminated by unattended tool-initiated builds. Constrain the signal to observable instrumentation code and queries; do not generalize productivity ratings to individuals.                                                                                                                                                                             |
| 8. Style Guides and Rules             | **Analyzed — 1 new, 1 publication-only**                       | **SEG-004**: a consequential, deterministic mandatory rule may be bypassed when no required validation checks eligible changes ("Applying the Rules," "Error Checkers," "Code Formatters"). **AR-006**: source support for consistency in equivalent coding conventions ("Guiding Principles," "The Style Guide"). No arbitrary universal style rules or formatter mandate for every project.                                                                                                                                                                                                                                                       |
| 9. Code Review                        | **Analyzed — 1 new, 1 enrichment**                             | **SEG-005**: a patch with independently deliverable concerns increases review and rollback risk ("Write Small Changes," "Bug Fixes and Rollbacks"). **GH-004** enriched with an evidence-based change-history rationale check from "Write Good Change Descriptions." Do not interpret Google's rough 200-line preference or one-reviewer convention as universal hard limits.                                                                                                                                                                                                                                                                       |
| 10. Documentation                     | **Analyzed — 1 enrichment here, 1 transferred to sibling #59** | **DO-001**: audience/purpose matters when boilerplate or internal implementation detail obscures relevant usage ("Know Your Audience," "The Parameters of Good Documentation"). **DO-002**: readers need an effective entry point from landing pages and API references to authoritative tutorials and constraints ("Documentation Types"); this enrichment was implemented in sibling #59 to avoid conflicting edits. **SEG-002**, introduced in sibling #59, already addresses stale authoritative documentation. Its structured Supporting Publications citation was updated in #59 to include this chapter, avoiding a duplicate in this child. |

## Changes in this child PR

- **New signals (3):** `SEG-003`, `SEG-004`, `SEG-005` in `signals/software-engineering-google/`.
- **Substantive enrichments in this child (2):** `DO-001`, `GH-004`.
- **Supporting Publications only (1):** `AR-006`.
- **Existing sibling signals updated directly in #59 (2):** `SEG-002` now cites Chapter 10 (Deprecating Documents / Documentation Is Like Code); `DO-002` now also carries Chapter 10 source attribution and the documentation entry-point diagnostic. Neither record is edited in this child.
- **Zero-result chapter (1):** chapter 6.
- **New and updated documents:** 6 signal files and this batch coverage document.

## Rejected, deduplicated or limited candidate groups (10)

1. Leader's inability to delegate or protect personal energy (Chapter 6): not a repository-inspectable code finding.
2. Leadership's unexamined trade-offs (Chapter 6): generic judgment without a technical root-cause construct.
3. A universal rule against quantitative engineer productivity metrics (Chapter 7): book cautions against unreliable proxies; measurement can still be legitimate.
4. "Number of lines of code" as an automatic defect (Chapter 7): a metric is questionable only relative to its actual stated purpose and use; SEG-003 demands a demonstrable mismatch.
5. Style-guide disagreement or unused new language syntax by itself (Chapter 8): subjective preference and trade-off, not a code-level defect.
6. General architectural inconsistency relabeled as style policy (Chapter 8): already covered by AR-006; cite rather than duplicate.
7. Every manually reviewed rule must be linted (Chapter 8): many rules need expert judgment; SEG-004 is limited to proven deterministic, material rules.
8. A hard 200-line PR cap, compulsory one-reviewer rule or 24-hour response SLA (Chapter 9): Google-specific operational preferences, not universal code review signals.
9. Missing PR descriptions as a new signal (Chapter 9): durable rationale already covered by GH-004; add diagnostics and source instead.
10. Old documents, missing onboarding guidance, and wide-ranging style/documentation rules as three new signals (Chapter 10): use sibling SEG-002, DO-002 and DO-001 as appropriate; no duplicate title-based signals.

## Deduplication boundaries and false-positive prevention

- SEG-003 focuses on mismatched event populations in real instrumentation, not poor team management, inaccurate performance scores assumed from absence of evidence or every approximate metric.
- SEG-004 requires a material mandatory policy and a verifiable gap in machine-checkable coverage; distinct from AR-006 inconsistency, TL-007 duplicated rule configurations and CI-019 a broken required gate.
- SEG-005 requires genuinely separable concerns with actual review/rollback impact; distinct from insufficient issue or PR prose (GH-002, GH-004). Atomic migrations and generated sweeping edits are not inherently problematic.
- DO-001 was enriched in this child; DO-002 Chapter 10 findings were consolidated directly into the existing record in sibling #59, avoiding competing versions of one canonical file.
- **Integration note:** the SEG-002 Chapter 10 citation remains in sibling #59 (commit `5388bfdf39c5008b759b538295e379527f7794de`). The DO-002 Chapter 10 diagnostic and citation were also incorporated into sibling #59 during its current-master reconciliation (commit `f79097695f03ab835bd6670f469806c068eff766`). Preserve those changes when integrating. This child does not modify either canonical record.

## Validation and remaining checks

- Book chapters 6–10 inspected in source PDF; all chapter outcomes recorded, including zero-signal chapter 6.
- Metadata and all five required diagnostic sections checked for new signals; publication attribution and existing IDs preserved.
- Full repository executable schema validation / CI and cross-sibling integration review still required before merge.
- **Overall analyzed independently:** chapters 1–10 / 25 (40%) across sibling PRs #59 and this PR. **Merged coverage in parent:** not yet integrated (both children remain draft).
- **Next batch:** chapters 11–15 (Testing Overview, Unit Testing, Test Doubles, Larger Testing, Deprecation).
