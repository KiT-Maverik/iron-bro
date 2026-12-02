# A Philosophy of Software Design (2018) — Iron Bro source analysis

## Source and rules
- **Book:** John K. Ousterhout, *A Philosophy of Software Design*, first edition (v1.0 April 2018; provided PDF printing history also lists v1.01 November 2018), Yaknyam Press, ISBN 978-1-7321022-0-0.
- **Author's publication page:** https://web.stanford.edu/~ouster/cgi-bin/book.php
- **Input:** user-provided complete first-edition PDF, 188 PDF pages. Source content is paraphrased; no book pages or illustrations are committed.
- **Scope:** one book, one Draft PR; batches of five chapters; after each batch stop pending `go`.
- **Signal gate:** a repeatable and repository-inspectable issue with concrete diagnostic evidence, real consequences, legitimate exceptions and contextual remediation. No mechanical inversion of every recommendation.
- **Cross-PR dedup:** working master and in-progress PRs #30 (Refactoring.Guru), #31 (Clean Code) and #39 (Clean Code second edition) considered. Do not duplicate their still-unmerged files, and revisit publication links upon eventual integration.

**Current progress:** 15/21 chapters analyzed; 10 newly authored APSD signals; next batch chapters 16–20. All changes in PR #49.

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
| 11 | Design it Twice | Analyzed | Alternative-design comparison is methodology; no independent repository signal |
| 12 | Why Write Comments? The Four Excuses | Analyzed | New APSD-009; DO-002 enriched; avoid generic comment-coverage rules |
| 13 | Comments Should Describe Things that Aren't Obvious from the Code | Analyzed | New APSD-009 and APSD-010; DO-001, DO-002 and DO-003 enriched |
| 14 | Choosing Names | Analyzed | Existing unmerged CC-022 covers vague names; no duplicate; naming trade-offs documented |
| 15 | Write The Comments First | Analyzed | APSD-001 enriched; comments-first workflow is methodology, not a code defect |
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
- **Next at the time:** chapters 6–10 (subsequently completed in Batch 2).
- **Validation:** authored metadata and five standard signal sections reviewed manually; executable repository formatting/schema checks and integration verification not yet executed.

## Outstanding
1. Recheck semantic uniqueness against all open sibling branches after their integration; no one PR has the entire unmerged catalog.
2. Add exact Ousterhout supporting-publication references to relevant canonical signals from PR #30/#31 when those signals become part of the baseline, preserving independent edits and attribution.
3. Complete chapters 16–21 and the final Red Flags/Principles summaries.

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
- **Running totals:** 8 new signals (APSD-001 through APSD-008) and 7 distinct baseline catalog signals enriched (AR-005, AR-009, AR-013, AR-014, AR-015, AR-017, DO-002). New signals APSD-001 and APSD-004 were also enriched in Batch 2.
- **Coverage at the end of Batch 2:** 10 / 21 chapters. Chapters **11–15** were subsequently completed in Batch 3. Supplementary red-flag and principle summaries remain for final audit.
- **Source:** supplied first-edition PDF, pages 50–98. Chapter and section locators are verified from this source; external author page is a bibliographic locator, not a substitute for chapter text.
- **Validation:** required sections and publication citations authored; schema/format/CI executable checks not run in this GitHub-only session.

### Cross-branch publication follow-up
When PR #30 / #31 integrate, cite this Ousterhout edition on their canonical signals where the book directly supports the underlying mechanism, particularly RG-CS-023 (pass-through methods), RG-RT-001 (shallow forwarding), RG-CS Duplicate Code, routine exceptions (RG-RT), CC-030 (error handling abstraction), and CC-045 (conjoined methods). Do not overwrite independent branch edits or create shadow copies.

## Batch 3 — Chapters 11–15 (PDF pages 99–141)

| Source | Candidate / evidence | Decision | Duplication / practical signal boundary |
| --- | --- | --- | --- |
| Ch. 11 | Designing multiple substantially different text-editing interfaces and comparing consumer costs | **No new signal** | A design exploration technique, not a discoverable defect solely because only one design was sketched |
| Ch. 11 | Character-by-character text API forces callers into repetitive loops | **APSD-001 / APSD-005 already cover** | Caller burden and poor mechanism/use-case boundary; no duplicate design-it-twice signal |
| Ch. 12 §12.1 | A signature cannot express a method's inclusive/exclusive range, side effects or usage limits | **New APSD-009** | Consequential unresolved consumer contract; DO-002 concerns a documented contract hidden away, not one lacking specification |
| Ch. 12 §§12.2–12.4 | Delayed comments, reluctance to write comments, comments as a general requirement | **Not new signals** | Process/discipline observations; no blanket missing-comment violation or quantitative comment quota |
| Ch. 12 §12.5 | Design intent and non-obvious constraints absent from code | **APSD-009 and DO-002** | Require demonstrable reader- or caller-relevant missing knowledge |
| Ch. 13 §13.1 | Commenting conventions and tool formats | **Not a signal** | Local documentation workflow style alone is not a code weakness |
| Ch. 13 §13.2 | Trivial comments simply repeat code or identifier names | **DO-001 enriched** | Existing low-information documentation mechanism; not a new Ousterhout-branded record |
| Ch. 13 §13.3 | Field/container shape, units, missing-key meaning, offset semantics omitted | **APSD-009** | Same missing-consumer-semantics mechanism; comments only where types/conventions are insufficient |
| Ch. 13 §13.4 and §13.6 | Line-by-line comment narration obscures purpose and non-obvious rationale | **DO-001 enriched** | More abstract explanation of intent may help complex code; not a blanket comment requirement |
| Ch. 13 §13.5 | `IndexLookup` interface comment exposes internal RPC names, concurrency constants, or low-level implementation while obscuring real API | **New APSD-010** | Private mechanics misrepresented as consumer contract. Distinct from APSD-001 (underlying weak abstraction) and DO-001 (unhelpful boilerplate) |
| Ch. 13 §13.5 | Correct use depends on unstated argument, return, failure, side-effect or progress semantics; e.g. `isReady()` | **APSD-009** | Define caller-observable behavior, not how the operation implements it |
| Ch. 13 §13.7 | Distributed invariants for statuses or zombie servers have no discoverable canonical design explanation | **DO-002 and DO-003 enriched** | One authoritative design explanation with specific references; when possible derive/enforce shared facts rather than duplicate checklists |
| Ch. 14 §§14.1–14.4 | One name `block` stands for both logical file-block and physical disk-block numbers, making misuse plausible | **Existing CC-022 in unmerged PR #31; no new record** | Same misleading-identifier defect, with a concrete book example. Add citation to owning CC-022 on integration |
| Ch. 14 §§14.3–14.5 | Vague names, overloaded meaning, predicate booleans and scope-dependent short names | **Existing CC-022; no new signal** | No universal minimum identifier length; established conventions and very local loop indices may suffice |
| Ch. 14 §14.3 | Name impossible to make precise because one variable embodies several concepts | **CC-022 / broader decomposition checks** | Inspect underlying concept and representation, not merely rename by style rule |
| Ch. 15 §§15.1–15.2 | Write interface comments before the implementation | **No new signal** | Process chronology is not observable as an enduring code-level defect; absence of evidence of earlier comment writing cannot be a finding |
| Ch. 15 §15.3 | A complete interface contract is extremely hard to describe concisely | **APSD-001 enriched** | A clue to inspect the *actual API* for excess complexity; long comments are not themselves grounds for a finding |
| Ch. 15 §§15.4–15.6 | Author's experience, productivity and fun writing comments early | **No signal** | Methodology and subjective process benefits, not inspectable code weakness |

### Batch 3 results and evidence
- **New signals (2):** APSD-009 (missing consequential consumer-facing API semantics), APSD-010 (private implementation mechanics advertised as public API contract).
- **Existing signals substantively enriched and cited (4):** DO-001 (obvious code-comment noise), DO-002 (discoverability of cross-module design decisions), DO-003 (traceability from documented invariant to enforcing code), APSD-001 (hard-to-describe interface red flag).
- **Existing signal citation-only (0)** in this PR batch; each citation update includes diagnostic or remediation content.
- **Cross-PR dedup:** Do not create a new naming signal: `CC-022` in open PR [#31](https://github.com/KiT-Maverik/iron-bro/pull/31) already covers identifiers that conceal concepts; its canonical source attribution to Ousterhout Chapter 14 is pending merge/integration, not shadow-written in this PR.
- **Source-specific qualification:** no categorical mandate to comment every declaration, increase variable-name length, choose one API design by process alone or require a comments-first git chronology.
- **Source location:** direct review of user-provided first-edition PDF pp. **99–141**, including Chapter 13 code and interface-documentation examples and Chapter 14's file-block/disk-block ambiguity. The author-page link is bibliographic; it is not claimed to contain the text.
- **Running total (Chapters 1–15):** **10 new APSD signals**, **9 distinct original baseline signals** substantively enriched (`AR-005`, `AR-009`, `AR-013`, `AR-014`, `AR-015`, `AR-017`, `DO-001`, `DO-002`, `DO-003`). Newly created APSD-001/APSD-004 have also received subsequent enrichment.
- **Verification scope:** records and source-to-signal mapping checked for canonical metadata/sections, semantic overlap and source attribution; full repository formatter/schema/CI runs and integration of sibling branches still pending.
- **Next:** chapters **16–20**. After that, chapter 21 and supplemental Principles/Red Flags summaries.
