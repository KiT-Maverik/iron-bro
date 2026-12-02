# A Philosophy of Software Design (2018) — Iron Bro source analysis

## Source and rules
- **Book:** John K. Ousterhout, *A Philosophy of Software Design*, first edition (v1.0 April 2018; provided PDF printing history also lists v1.01 November 2018), Yaknyam Press, ISBN 978-1-7321022-0-0.
- **Author's publication page:** https://web.stanford.edu/~ouster/cgi-bin/book.php
- **Input:** user-provided complete first-edition PDF, 188 PDF pages. Source content is paraphrased; no book pages or illustrations are committed.
- **Scope:** one book, one Draft PR; batches of five chapters; after each batch stop pending `go`.
- **Signal gate:** a repeatable and repository-inspectable issue with concrete diagnostic evidence, real consequences, legitimate exceptions and contextual remediation. No mechanical inversion of every recommendation.
- **Cross-PR dedup:** current master plus in-progress PR #30 (Refactoring.Guru) and PR #31 (Clean Code) considered. Do not duplicate their still-unmerged files, and revisit publication links upon eventual integration.

## Complete table of contents and coverage
| Chapter | Title | Status | Recorded result |
| --- | --- | --- | --- |
| 1 | Introduction (It's All About Complexity) | Analyzed | Review philosophy; warning signs are hypotheses, not defects |
| 2 | The Nature of Complexity | Analyzed | AR-015 enriched; change amplification, cognitive load, hidden dependencies |
| 3 | Working Code Isn't Enough | Analyzed | Tactical-vs-strategic practice is process guidance, not a standalone repository code signal |
| 4 | Modules Should Be Deep | Analyzed | New APSD-001; AR-005 and AR-017 enriched; shallow interfaces distinct from file size |
| 5 | Information Hiding (and Leakage) | Analyzed | New APSD-002, APSD-003, APSD-004; AR-015, AR-017 and DO-002 enriched |
| 6 | General-Purpose Modules are Deeper | Pending | — |
| 7 | Different Layer, Different Abstraction | Pending | — |
| 8 | Pull Complexity Downwards | Pending | — |
| 9 | Better Together Or Better Apart? | Pending | — |
| 10 | Define Errors Out Of Existence | Pending | — |
| 11 | Design it Twice | Pending | — |
| 12 | Why Write Comments? The Four Excuses | Pending | — |
| 13 | Comments Should Describe Things that Aren't Obvious from the Code | Pending | — |
| 14 | Choosing Names | Pending | — |
| 15 | Write The Comments First | Pending | — |
| 16 | Modifying Existing Code | Pending | — |
| 17 | Consistency | Pending | — |
| 18 | Code Should Be Obvious | Pending | — |
| 19 | Software Trends | Pending | — |
| 20 | Designing for Performance | Pending | — |
| 21 | Conclusion | Pending | — |

**Supplementary material:** Preface; Index; Summary of Design Principles; Summary of Red Flags. The summaries and index remain to be audited after the numbered chapters.

## Batch 1 (chapters 1–5): source-to-signal decisions
| Source | Candidate/problem | Disposition | Rationale |
| --- | --- | --- | --- |
| Ch. 1 | "red flags" as a code-review method | Not a signal | Evaluation method, not an independently discoverable code failure |
| Ch. 2, 2.2–2.3 | Change amplification / duplicated design facts | AR-015 enrichment | Already covered by multiple sources of truth; added dependency/format investigation |
| Ch. 2, 2.2–2.3 | Cognitive load and unknown unknowns, in general | Not a signal | Symptoms, not a specific actionable causal mechanism |
| Ch. 3 | Tactical programming / recurring quick patches | Not a signal | Workflow tendency; isolated patches need a concrete structural signal |
| Ch. 4, 4.3–4.7 | Shallow module/API | New APSD-001 | Interface depth and caller burden, not class size or method count |
| Ch. 4, 4.6 | Classitis / splitting on length alone | AR-005 enrichment | Clarifies over-decomposition false positives; contextualizes cohesion |
| Ch. 4–5 | Uncontrolled public interface burden | AR-017 enrichment | Extends already existing export/contract concern; distinguish APSD-001 |
| Ch. 5, 5.2 | Same format/policy knowledge in multiple modules | AR-015 enrichment | Already a multiple-maintained-fact mechanism |
| Ch. 5, 5.3–5.5 | Temporal decomposition | New APSD-002 | Specific observable boundary mistake with shared knowledge |
| Ch. 5, 5.6 | Live mutable representation exposed to callers | New APSD-003 | Owner mutation/representation leak, distinct from generic vendor coupling |
| Ch. 5, 5.7 | Callers supply mechanically derivable values | New APSD-004 | Concrete unsafe/misleading common-case API requirement |
| Ch. 4, 4.2 | Hidden informal usage constraints | DO-002 enrichment | Usage constraints must be discoverable at the interface, not all documented elsewhere |

## Semantic duplicate checks and boundary notes
- **RG-CS-012 Shotgun Surgery** (unmerged PR #30) covers the change-amplification manifestation; do not create an Ousterhout-branded duplicate.
- **RG-CS-017 Lazy Class** covers almost-empty class without useful responsibility. APSD-001 instead requires evidence of an expensive public interface with little encapsulation value, including fully active modules.
- **RG-CS-023 Middle Man** and **RG-RT-001 Unnecessary Method Indirection** cover primarily forwarding shells. Only consider APSD-001 if independent interface-depth problems remain.
- **RG-CS-020 Inappropriate Intimacy** concerns direct internals coupling; APSD-003 specifically requires a live mutable representation escaping its owner.
- **CC-031 Third-Party API Details Leak Across Application Boundaries** concerns externally controlled vendor types, not all module-owned representation leaks.
- If the same root cause matches AR-015, APSD-002 and RG-CS-012, report once with the most diagnostic evidence.
- Publication updates to signals living exclusively in *unmerged* PR #30/#31 are **pending integration**, rather than adding dummy duplicate files or silently overwriting another PR's branch.

## Changes made in batch 1
- **New:** APSD-001, APSD-002, APSD-003, APSD-004 (4).
- **Substantively enriched with Supporting Publications:** AR-005, AR-015, AR-017, DO-002 (4).
- **Supporting Publications only:** none (0).
- **Rejected or consolidated:** broad complexity symptoms, tactical programming as a standalone signal, generic "information leakage", change amplification, "classitis" as a second label, and other overlapping generic abstraction symptoms (7 conceptual groupings).
- **Future:** chapters 6–10, after the current batch is reviewed.
- **Validation:** authored metadata and five standard signal sections reviewed manually; executable repository formatting/schema checks and integration verification not yet executed.

## Outstanding
1. Recheck semantic uniqueness against all open sibling branches after their integration; no one PR has the entire unmerged catalog.
2. Add exact Ousterhout supporting-publication references to relevant canonical signals from PR #30/#31 when those signals become part of the baseline, preserving independent edits and attribution.
3. Complete chapters 6–21 and the final Red Flags/Principles summaries.
