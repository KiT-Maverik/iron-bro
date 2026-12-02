# A Philosophy of Software Design (2018) — Iron Bro source analysis

## Source and rules
- **Book:** John K. Ousterhout, *A Philosophy of Software Design*, first edition (v1.0 April 2018; provided PDF printing history also lists v1.01 November 2018), Yaknyam Press, ISBN 978-1-7321022-0-0.
- **Author's publication page:** https://web.stanford.edu/~ouster/cgi-bin/book.php
- **Input:** user-provided complete first-edition PDF, 188 PDF pages. Source content is paraphrased; no book pages or illustrations are committed.
- **Scope:** one book, one Draft PR; batches of five chapters; after each batch stop pending `go`.
- **Signal gate:** a repeatable and repository-inspectable issue with concrete diagnostic evidence, real consequences, legitimate exceptions and contextual remediation. No mechanical inversion of every recommendation.
- **Cross-PR dedup:** working master and in-progress PRs #30 (Refactoring.Guru), #31 (Clean Code) and #39 (Clean Code second edition) considered. Do not duplicate their still-unmerged files, and revisit publication links upon eventual integration.

**Current progress:** 10/21 chapters analyzed; 8 newly authored APSD signals; next batch chapters 11–15. All changes in PR #49.

## Complete table of contents and coverage
| Chapter | Title | Status | Recorded result |
| --- | --- | --- | --- |
| 1 | Introduction (It's All About Complexity) | Analyzed | Review philosophy; warning signs are hypotheses, not defects |
| 2 | The Nature of Complexity | Analyzed | AR-015 enriched; change amplification, cognitive load, hidden dependencies |
| 3 | Working Code Isn't Enough | Analyzed | Tactical-vs-strategic practice is process guidance, not a standalone repository code signal |
| 4 | Modules Should Be Deep | Analyzed | New APSD-001; AR-005 and AR-017 enriched; shallow interfaces distinct from file size |
| 5 | Information Hiding (and Leakage) | Analyzed | New APSD-002, APSD-003, APSD-004; AR-015, AR-017 and DO-002 enriched |
| 6 | General-Purpose Modules are Deeper | Analyzed | New APSD-005; APSD-001 enriched; compare general mechanism with use-case policy |
| 7 | Different Layer, Different Abstraction | Analyzed | New APSD-006 and APSD-008; APSD-001 and AR-009 enriched |
| 8 | Pull Complexity Downwards | Analyzed | APSD-004 enriched; configuration burden and legitimate caller-owned choices |
| 9 | Better Together Or Better Apart? | Analyzed | APSD-005, APSD-001, AR-005, AR-009 enriched; no cloned CC-045 |
| 10 | Define Errors Out Of Existence | Analyzed | New APSD-007; AR-013 and AR-014 enriched; no cloned CC-030 or RG-RT |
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
3. Complete chapters 11–21 and the final Red Flags/Principles summaries.

## Batch 2 — Chapters 6–10 (PDF pages 50–98)

| Chapter / sections | Candidate and decision | Reasoning and duplicate boundary |
| --- | --- | --- |
| Ch. 6 §§6.1–6.5 | **New APSD-005**: use-case-specific policy in reusable mechanisms | Recognizable boundary: consumer workflow changes force core changes; distinguish CC-011 misplaced utilities and AR-005 unrelated responsibilities |
| Ch. 6 §§6.3–6.5 | **APSD-001 enriched**: excessively specialized or overly granular API | Keep the core abstraction simple without over-generalizing; no mechanical "all generality is good" rule |
| Ch. 7 §§7.1–7.3 | **APSD-001 and AR-009 enriched**: pass-through interfaces, decorator proliferation | Already covered by unmerged RG-CS-023 and RG-RT-001; do not label all wrappers as defects; dispatchers and meaningful decorators can be valid |
| Ch. 7 §7.4 | Representation follows implementation rather than useful consumer operation | **Covered by APSD-001/APSD-003**; no extra signal |
| Ch. 7 §7.5 | **New APSD-006**: incidental parameters forwarded through uninterested intermediaries | Explicit propagation differs from RG-RT hidden call-time ambient dependencies |
| Ch. 7 §7.5 | **New APSD-008**: shared context grows into mutable global dependency hub | A warned-about trade-off in the author's suggested context solution; distinguish legitimate scoped, immutable contexts |
| Ch. 8 §§8.1–8.2 | **APSD-004 enriched**: internally knowable defaults/configuration passed to user | Same underlying mechanism as unnecessary caller-provided details; avoid duplicate configuration signal |
| Ch. 8 §8.3 | "Pull complexity down" as a universal rule | **Rejected**: only relevant when lower module owns the concern and simplifies many callers; no god-module mandate |
| Ch. 9 §§9.1–9.4 | Cohesion, information sharing, duplication and special/general separation | **APSD-005, AR-005, AR-009 enriched**; repeated code already covered by RG-CS Duplicate Code in PR #30 |
| Ch. 9 §§9.5–9.7 | UI selection/cursor and undo-history examples | **APSD-005 evidence**; do not create an example-specific signal |
| Ch. 9 §9.8 | Conjoined methods separated despite shared state | **APSD-001 and AR-005 enriched**; unmerged CC-045 already covers scattered closely related implementation |
| Ch. 10 §§10.2–10.5 | Routine conditions implemented as exceptions | **AR-013 enriched**; Refactoring.Guru routine-exception signal exists in PR #30 |
| Ch. 10 §§10.6–10.7 | Low-level masking versus centralized error response generation | **AR-014 enriched** on failure suppression; unmerged CC-030 handles misaligned error taxonomy/aggregation; no clone |
| Ch. 10 §10.8 | Crash on unrecoverable errors | **Not promoted**: depends on service availability, replication, fault tolerance and contract; not a universal prohibition or mandate |
| Ch. 10 §10.9 | **New APSD-007**: avoidable special-state branching | Neutral/empty representation can sometimes remove repeated branches, only if absent and empty have the same semantics |
| Ch. 10 §10.10 | Masking genuine losses and peer failures | **AR-014 enriched**; caller-important failures must remain observable |

### Change inventory — Batch 2
- **New signals (4):** APSD-005, APSD-006, APSD-007, APSD-008.
- **Existing signals substantively enriched with relevant Supporting Publications (6):** APSD-001, APSD-004, AR-005, AR-009, AR-013, AR-014.
- **Existing signals citation-only (0).**
- **Rejected/consolidated dispositions:** 12 source candidates in the table were merged into earlier signals, deferred to canonical unmerged PRs, or judged too broad/contextual to report independently. The other four rows identify new signals.
- **Running totals:** 8 new signals across Chapters 1–10; 8 distinct previously existing records enriched in this PR (AR-005, AR-009, AR-013, AR-014, AR-015, AR-017, DO-002 and APSD-001/APSD-004 are new in this PR and subsequently enriched; count distinct legacy baseline records = 6).
- **Coverage:** 10 / 21 chapters. Next batch: **11–15**. Supplementary red-flag and principle summaries remain for final audit.
- **Source:** supplied first-edition PDF, pages 50–98. Chapter and section locators are verified from this source; external author page is a bibliographic locator, not a substitute for chapter text.
- **Validation:** required sections and publication citations authored; schema/format/CI executable checks not run in this GitHub-only session.

### Cross-branch publication follow-up
When PR #30 / #31 integrate, cite this Ousterhout edition on their canonical signals where the book directly supports the underlying mechanism, particularly RG-CS-023 (pass-through methods), RG-RT-001 (shallow forwarding), RG-CS Duplicate Code, routine exceptions (RG-RT), CC-030 (error handling abstraction), and CC-045 (conjoined methods). Do not overwrite independent branch edits or create shadow copies.
