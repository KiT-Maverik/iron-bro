# Code Complete (2nd edition, 2004) — Iron Bro book analysis

## Bibliography and provenance

- **Book:** Steve McConnell, *Code Complete: A Practical Handbook of Software Construction*, 2nd edition (2004).
- **Publisher:** Microsoft Press, a division of Microsoft Corporation.
- **ISBN:** 978-0-7356-1967-8 (ISBN-10: 0-7356-1967-0).
- **Publication listing:** https://www.microsoftpressstore.com/store/code-complete-9780735619678
- **Source analyzed:** User-provided 952-page PDF; printed page references below follow the book, not PDF page numbers.
- **Scope:** One dedicated draft PR, five sequential chapters per batch, stop after each batch until the user's next `go`.

### Microsoft attribution: essential evidence boundary

**Microsoft Press published the book; publication is not a verified Microsoft engineering observation.** The copyright page explicitly says that the book represents the author's views and that its illustrative organizations and events are fictitious unless separately established. No signal extracted merely from the book may be reported as “observed at Microsoft,” assigned Microsoft as a reporter, or counted as a real-world review confirmation. New or previously existing signals receive a `supportingPublications` entry attributing the relevant passage to **Steve McConnell and Microsoft Press (2004)**. Preserve existing `basis`, `source`, and `reporter`; attribution does not change their meaning. Only a separately evidenced, specifically identified Microsoft incident could support an employer-specific observation; require the exact passage and independent context.

The book synthesizes published research and professional experience from many sources. It is evidence of a published engineering recommendation, not telemetry or an employer case-study database. Do not turn general guidance into unconditional code-review rules; evaluate modern language/runtime features and supported exceptions. Do not quote long source passages or commit copyrighted book content.

## Complete contents and status

| # | Chapter | Status |
| --- | --- | --- |
| 1 | Welcome to Software Construction | Analyzed (batch 1) |
| 2 | Metaphors for a Richer Understanding of Software Development | Analyzed (batch 1) |
| 3 | Measure Twice, Cut Once: Upstream Prerequisites | Analyzed (batch 1) |
| 4 | Key Construction Decisions | Analyzed (batch 1) |
| 5 | Design in Construction | Analyzed (batch 1) |
| 6 | Working Classes | Analyzed (batch 2) |
| 7 | High-Quality Routines | Analyzed (batch 2) |
| 8 | Defensive Programming | Analyzed (batch 2) |
| 9 | The Pseudocode Programming Process | Analyzed (batch 2) |
| 10 | General Issues in Using Variables | Analyzed (batch 2) |
| 11 | The Power of Variable Names | Pending |
| 12 | Fundamental Data Types | Pending |
| 13 | Unusual Data Types | Pending |
| 14 | Organizing Straight-Line Code | Pending |
| 15 | Using Conditionals | Pending |
| 16 | Controlling Loops | Pending |
| 17 | Unusual Control Structures | Pending |
| 18 | Table-Driven Methods | Pending |
| 19 | General Control Issues | Pending |
| 20 | The Software-Quality Landscape | Pending |
| 21 | Collaborative Construction | Pending |
| 22 | Developer Testing | Pending |
| 23 | Debugging | Pending |
| 24 | Refactoring | Pending |
| 25 | Code-Tuning Strategies | Pending |
| 26 | Code-Tuning Techniques | Pending |
| 27 | How Program Size Affects Construction | Pending |
| 28 | Managing Construction | Pending |
| 29 | Integration | Pending |
| 30 | Programming Tools | Pending |
| 31 | Layout and Style | Pending |
| 32 | Self-Documenting Code | Pending |
| 33 | Personal Character | Pending |
| 34 | Themes in Software Craftsmanship | Pending |
| 35 | Where to Find More Information | Pending |

The Preface, checklists, bibliography and index also require a final supplementary coverage review; these are not numbered chapters.

## Batch 1 — chapters 1–5 (complete)

| Chapter / source | Repository-observable candidate | Canonical outcome / reason |
| --- | --- | --- |
| 1, §§1.1–1.3 | Treat construction, debugging or engineering discipline itself as a code smell | **Not a signal**; development-process framing without a specific source-visible defect |
| 2, §§2.1–2.3 | Rigid metaphor or single-methodology allegiance | **Not a signal**; heuristic framing, not a concrete inspectable implementation defect |
| 3, §§3.1–3.4 | Missing problem definition and upfront preparation | **Not promoted**; requirements/process concern without demonstrable defective code-level cause. Apply only if a concrete violated repository contract can be traced |
| 3, §3.5, pp. 45–46 | Unexpected direct communication between subsystems in a declared architecture | **AR-027**; requires a real, documented layering/dependency boundary, not merely a missing diagram |
| 3, §3.5, pp. 45–53 | Architecture must account for data, resources, errors, performance and change | **No catch-all signal**; these are distinct constraints and mostly later-chapter topics; investigate the concrete mechanism before matching existing signals |
| 4, §4.1, pp. 61–66 | Programming-language suitability | **Not promoted**; technology choice alone is not bad code, and 2004 language comparisons are historically contingent |
| 4, §4.2, p. 66 | Equivalent components use inconsistent programming conventions | **AR-006**; only when inconsistency materially obscures architecture or maintenance; no enforced formatting preference |
| 4, §§4.3–4.4, pp. 66–70 | Choosing inappropriate construction practices for technology maturity | **Not a signal** without source-visible consequences and a concrete decision that violates supported constraints |
| 5, §5.2, pp. 79–81; §5.3, p. 105 | Low cohesion / unrelated responsibilities in one owner | **AR-005**, not a new class-size rule |
| 5, §5.3, pp. 92–93, 100 | Internal implementation details needlessly public | **AR-017**; a package/public consumer boundary and demonstrated cost must exist |
| 5, §5.3, pp. 94–95, 107 | Changeable decisions, constants and data ownership scattered among modules | **AR-015**, not a second duplication signal |
| 5, §5.3, pp. 100–102 | Coupling to undocumented collaborator-internal semantics | **CC-013**; distinguish from unsafe temporal operation order and purposeful contract-level coupling |
| 5, §5.3, p. 102 | Hidden initialization / operation-order prerequisite | **CC-018**, not a second semantic-coupling report for the same root cause |
| 5, §5.3, pp. 103–105 | Force-fitting patterns or creating an abstraction only to use it | **AR-009**; assess demonstrated cost and real extension needs, not the mere presence of a pattern |
| 5, §5.3, pp. 89–99 | Information hiding, encapsulation, subclassing and change isolation | **Covered by existing AR-005, AR-017, AR-015, AR-009 and related signals**; do not turn every design heuristic into a duplicate |
| 5, §§5.4–5.5, pp. 110–121 | Iterative designs, prototyping, top-down/bottom-up and methodology choice | **Not promoted**; methods for developing design, not independent code-level symptoms |

**Batch-1 outcome:** 0 new signals; 0 substantive content enrichments; 8 existing records given the relevant Microsoft Press supporting publication (AR-005, AR-006, AR-009, AR-015, AR-017, AR-027, CC-013, CC-018). All first-five-chapter opportunities were considered in the source; the decision not to create a new record follows semantic deduplication, not absence of useful material.

**Batch 1 handoff:** chapters 6–10 were subsequently completed in batch 2. Revisit all citations and semantic coverage when other book PRs are merged.


## Batch 2 — chapters 6–10 (complete)

**Scope:** Ch. 6 *Working Classes* (pp. 125–160), Ch. 7 *High-Quality Routines* (pp. 161–186), Ch. 8 *Defensive Programming* (pp. 187–213), Ch. 9 *The Pseudocode Programming Process* (pp. 215–234), and Ch. 10 *General Issues in Using Variables* (pp. 237–258). Every numbered chapter was examined from the user-provided PDF, including chapters that yielded no independently new signal.

**Outcome:** **2 new signals** (CCOMP-001 and CCOMP-002); **0 existing signals substantively rewritten**; **25 distinct existing signals updated with source attribution only**, including **20 newly attributed to this book** and **5 already attributed in batch 1 whose bibliography entry was extended to cover a newly analyzed chapter**. One previously updated `RG-RT-010` reference was additionally extended within the batch for Chapter 10. No finding is claimed as Microsoft-observed.

### New independently actionable signals

| Signal | Source | Decision / boundary |
| --- | --- | --- |
| **CCOMP-001 — Function-Like Macro Changes Argument Evaluation Semantics** | Ch. 7, §7.7, pp. 182–184 | A macro that masquerades as a function can change operator grouping, duplicate evaluation of side-effectful arguments, or expand into unsafe statement scope. Requires expansion/call-site evidence; does **not** prohibit macros generally. |
| **CCOMP-002 — Required Behavior Executed Only Inside a Debug Assertion** | Ch. 8, §8.2, pp. 191–192 | A required operation embedded in diagnostic assertion evaluation disappears in builds that disable assertions. Distinct from CC-007 (deliberate suppression of a safety check) and RG-RT-015 (missing invariant enforcement). Compare actual supported build modes, not imagined ones. |

### Canonical mappings and new or expanded supporting publications

| Source chapter | Existing canonical signals updated | Diagnostic boundary / important distinction |
| --- | --- | --- |
| **6: Working Classes** | `RG-CS-007` Refused Bequest; `RG-CS-015` Data Class; `AR-005`, `AR-017`, `APSD-003`, `CC-013`, `CC-018` | Substitutability, data-only class with external behavior, overexposed class surface, shared mutable representation, unsupported semantic usage assumptions and temporal order. A class or interface is not wrong solely for having data, setters, or a single implementation. |
| **7: High-Quality Routines** | `RG-CS-001` Long Method; `RG-CS-004` Long Parameter List; `RG-RT-004` Parameter Reassignment; `RG-RT-002` Opaque Expressions; `RG-RT-010` Domain Literals; `CC-022`, `CC-003` | Focus on demonstrable semantic incoherence, implicit mutation and caller burden; chapter's rough numerical size/parameter heuristics are **not** repository-wide thresholds. Macro-specific mechanism is separately recorded as CCOMP-001. |
| **8: Defensive Programming** | `RG-RT-015` Unchecked Internal Invariants; `AR-014`, `RG-RT-022` Exceptions for Routine Branches; `AR-013`, `CC-030`, `SE-002` | Preserve failure distinctions relevant to recovery, enforce input trust boundaries, use assertions for internal assumptions, and avoid meaningless fallback chains. Appropriate correctness-vs-robustness policy depends on the application. Assertion-side-effect mechanism is separately recorded as CCOMP-002. |
| **9: The Pseudocode Programming Process** | `DO-001` — redundant low-value commentary | The author explicitly recommends removing pseudocode-derived comments when they merely repeat obvious operations (§9.3, pp. 230–232). A specific pseudocode-first workflow itself is **not** an Iron Bro code signal. |
| **10: General Issues in Using Variables** | `RG-RT-003` Local Variable Reuse; `RG-RT-021` Ambiguous Error Sentinels; `RG-CS-016` Dead Code; `RG-RT-010` Domain Literals; `AR-015` | Semantic role reuse and hidden value meanings are distinct from simple short-lived variables; potentially duplicated hard-coded values must have the same changeable meaning; unused variables require actual evidence of no supported use. |

**Source locator check:** Each addition refers to the second edition's *printed* chapter, section and page (PDF physical page offset differs). The five reused batch-1 records were `AR-005`, `AR-017`, `CC-013`, `CC-018`, and `AR-015`.

### Rejected interpretations and consolidation decisions

The following **14 conceptual candidate groups** did not warrant independent new IDs:

1. Any class with more than roughly seven members is a bad class — historical cognitive heuristic without a class-specific causal finding.
2. Use inheritance, or avoid inheritance, categorically — require substitutability and actual ownership/extension contracts; Refused Bequest covers the misuse.
3. A data-only DTO must always be made behavioral — intentional data carriers are legitimate; inspect behavior scattered into clients instead.
4. Every public getter/setter violates encapsulation — only unsafe exposure/consumer burden is actionable (AR-017/APSD-003).
5. All routines must be short — source explicitly supports naturally long cohesive routines.
6. More than seven parameters is automatically a defect — caller-facing argument coordination matters; not a numeric gate.
7. A function is bad just because it returns a status — requires ambiguous result or inconsistent failure contract.
8. Every assertion should be enabled in production — deployment contracts and risk differ; CCOMP-002 requires necessary side effects being skipped.
9. Every invalid input must trigger an exception or termination — correctness vs robustness depends on domain; error-handling choice alone is not a signal.
10. Every exception should be caught locally, or every failure thrown — the source frames trade-offs; report actual loss of semantics or misuse of normal control flow.
11. Requiring the Pseudocode Programming Process for every routine — workflow choice, not repository-observable defective code.
12. A variable not initialized next to declaration is automatically unsafe — assess definite assignment, language checking, and real state invariants.
13. Any global or long-lived variable must be removed — scope/risk requires evidence of harmful coupling or unintended state sharing; do not duplicate generic state signals.
14. Late binding is always preferable to early binding (or vice versa) — section 10.6 describes a flexibility/complexity trade-off, not a universal rule.

### Actual Microsoft engineering examples in this book

The following are **specific author-described positive engineering examples**, *not* negative findings or independent observations validated against Microsoft source repositories:

- **Microsoft Word, printed p. 193, Ch. 8 §8.2:** the author says internal invariants are asserted while production error-handling code also responds to those conditions if assertions do not catch them.
- **Microsoft Word, printed p. 205, Ch. 8 §8.6:** the author says debug-mode idle processing periodically checks a document object's integrity to reveal corruption sooner.

These should not populate Iron Bro's production findings/agent report counts, nor alter `reporter: null` or `basis: literature-derived` on any newly authored signal.

### Progress, validation and next handoff

- Chapters **1–10 / 35** analyzed; Chapter 9 contributed attribution but no new independent signal.
- Both new records use distinct `CCOMP-*` IDs, canonical frontmatter, cautious false-positive boundaries, explicit `reporter: null` and second-edition `supportingPublications`.
- Changes are limited to Markdown signal documents and this audit file, without application/database/API edits.
- No confirmed executable CI checks or full local build; a connector-only source/metadata validation is not the same as green CI.
- **Next batch:** chapters **11–15**. Stop here until the user's next `go`. PR must stay **draft** pending full-book audit; no merge without explicit approval.


## Validation and limitations

- Source chapters and specific sections verified against the supplied PDF. Existing canonical signal descriptions and metadata checked before amendments.
- Citation must match the *2004 second edition* and its printed chapter/section/pages; Microsoft Press is the publisher, **not** a real-world finding reporter.
- Executable local repository validation/CI is not claimed green from this connector-only review. Recheck every affected file in the final PR review.
