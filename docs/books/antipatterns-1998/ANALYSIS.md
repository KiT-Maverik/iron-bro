# AntiPatterns (1998) — Iron Bro source analysis

## Bibliography, source and review constraints

- **Book:** William J. Brown, Raphael C. Malveau, Hays W. McCormick III, Thomas J. Mowbray, _AntiPatterns: Refactoring Software, Architectures, and Projects in Crisis_ (John Wiley & Sons, 1998), ISBN **0-471-19713-0** / **978-0-471-19713-3**.
- **Publisher reference / URL used by Supporting Publications:** https://www.wiley-vch.de/en/areas-interest/computing-computer-sciences/computer-science-17cs/object-technologies-17cs6/antipatterns-978-0-471-19713-3
- **Source actually read:** user-supplied 157-page PDF with text, diagrams, examples, seven chapters and four appendices. The PDF is **not** committed to the repository.
- **Source/pagination limitation:** Wiley catalogs a 310-page edition, while this supplied file is 157 pages with its own printed page labels (1–156). All page citations here and in signal metadata refer to the **labels in the supplied PDF**, not verified locations in the retail edition. The supplied file ends in Appendix D's bibliography; its coverage does not establish that the edition's contents or pagination are identical.
- **PR:** [#54](https://github.com/KiT-Maverik/iron-bro/pull/54), branch `content/antipatterns-1998`, based on `master` (not the unrelated, much older `main`). One draft PR for the whole book.
- **Interpretation:** a harmful solution _in context_ is distinct from an automatic prohibition; detect inspectable choices in code/configuration/repository artifacts, check consequences and valid exceptions, and recommend justified improvement. The book is from 1998: CORBA, proprietary vendor release practices, compulsory OOP and lex/yacc prescriptions are not timeless standards.
- **Catalog checks:** read the current knowledge contract, taxonomy and representative canonical signals; checked relevant overlapping records from [Refactoring.Guru PR #30](https://github.com/KiT-Maverik/iron-bro/pull/30), merged to `master` on 2026-12-02. This branch still requires integration with `master`; avoid duplicating the now-canonical records or importing the same files into this PR without conflict review.

## Supplied PDF table of contents and coverage

| Part / item          | Book's heading                            | Batch     | Status                                                                            |
| -------------------- | ----------------------------------------- | --------- | --------------------------------------------------------------------------------- |
| Front matter         | Foreword; Executive Summary               | 1         | Read for framing                                                                  |
| Part I, Chapter 1    | Introduction to Patterns and AntiPatterns | 1         | Analyzed; no independent code-review signal                                       |
| Part I, Chapter 2    | AntiPatterns Reference Model              | 1         | Analyzed; source of context/forces/scale checks, no independent signal            |
| Part I, Chapter 3    | Templates for Patterns and AntiPatterns   | 1         | Analyzed; informs diagnosis and exceptions, no independent signal                 |
| Part I, Chapter 4    | Advice for Using AntiPatterns             | 1         | Analyzed; warns against indiscriminate fixes, no independent signal               |
| Part II, Chapter 5   | Software Development AntiPatterns         | 1         | Analyzed; all 14 named full/mini-antipatterns classified below; changes committed |
| Part II, Chapter 6   | Software Architecture AntiPatterns        | 2         | Analyzed; 13 named anti-patterns screened; changes committed                      |
| Part II, Chapter 7   | Software Project Management AntiPatterns  | 2         | Analyzed; 14 named anti-patterns screened; only code-visible cases mapped         |
| Part III, Appendix A | AntiPatterns Synopsis                     | 2 / final | Checked full/mini summary tables against 41 named entries in Chapters 5–7         |
| Part III, Appendix B | AntiPatterns Terminology                  | 2 / final | Checked conceptual distinctions and applicability vocabulary; no new signal       |
| Part III, Appendix C | Acronyms Used in AntiPatterns             | 2 / final | Checked acronym glossary; not independent diagnostic evidence                     |
| Part III, Appendix D | Bibliography                              | 2 / final | Screened source list; cited works not independently inspected or attributed       |

## Batch 1 — Chapters 1–5

### Chapters 1–4: scope and findings

- **Chapter 1** describes three viewpoints (developer, architect, manager), the difference between patterns and harmful context, and the need to address actual causes rather than merely naming a bad design. Vendor hype and organizational failure rates are not individually detectable software defects. **No signal created.**
- **Chapter 2** establishes root causes, _primal forces_ (functionality, performance, complexity, change, resources, technology transfer) and architectural scale. It discusses implementation-dependent interfaces, overcomplicated system contracts, hard-coded deployment assumptions and reinvention. These are useful diagnostic context but are not one additional undifferentiated "bad architecture" signal. Existing architecture/dependency records already cover specific mechanisms. **No independent signal created.**
- **Chapter 3** defines symptoms, consequences, typical causes, exceptions and refactored solutions as parts of a full AntiPattern. It makes context and scope explicit and separates a problematic solution from a remedy. This is guidance on **how to write/evaluate** signals rather than an inspectable repository failure. **No signal created.**
- **Chapter 4** says indiscriminate changes, blame and simultaneous refactoring can cause more harm than the detected problem. This validates Iron Bro's evidence gate, confirmation criteria and contextual exceptions. Team politics are not code evidence. **No signal created.**

### Chapter 5: all named antipatterns, exact dispositions

| Book antipattern (printed pages)         | Outcome in PR #54                                                                                                                              | Deduplication / context decision                                                                                                                                                                                               |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **The Blob** (42–48)                     | **[AR-005](../../../signals/architecture/AR-005.md) enriched**, source cited                                                                   | Detect actual concentration of unrelated responsibilities and passive collaborators, not a class-member threshold. Also overlaps with now-canonical RG-CS-002 on `master`                                                      |
| **Continuous Obsolescence** (48–49)      | No standalone signal; **rejected**                                                                                                             | Vendor release churn itself is not a code-level decision. Existing DE-007/DE-009/DE-010 apply to distinct demonstrated risks, but the source does not prove all of their exact mechanisms                                      |
| **Lava Flow** (49–54)                    | **[AR-012](../../../signals/architecture/AR-012.md) and [AR-019](../../../signals/architecture/AR-019.md) enriched**, source cited             | Obsolete dead artifacts versus unfinished _still-active_ migration paths need different evidence; do not double-report. Exact individual dead-code smell RG-CS-016 is merged to `master`                                       |
| **Ambiguous Viewpoint** (54)             | No standalone signal; **rejected for insufficient distinct code-level mechanism**                                                              | Mixing business, interface and implementation models is suspicious when it causes demonstrable contract confusion; missing or mixed diagrams alone are not a repository defect. Revisit only with independent evidence         |
| **Functional Decomposition** (54–57)     | No new signal; **covered by RG-CS-017 on `master`; no new signal**                                                                             | Class-per-operation without independent responsibility may be a needless class; but procedural/functional style is not inherently inferior or disallowed. Compare with RG-CS-017 and AR-009 before any additional record       |
| **Poltergeists** (57–60)                 | No new signal; **overlap deferred to sibling PR #30**                                                                                          | Superfluous short-lived forwarding classes resemble RG-CS-017 (Lazy Class) or RG-CS-023 (Middle Man). Do not ban stateless coordinators, transaction boundaries or thin adapters                                               |
| **Boat Anchor** (60–61)                  | **[DE-001](../../../signals/dependencies/DE-001.md) enriched; [DE-006](../../../signals/dependencies/DE-006.md) Supporting Publications only** | Only actual repository-integrated unnecessary/unused dependencies qualify; merely procuring unsuitable hardware or software cannot be established from source                                                                  |
| **Golden Hammer** (61–64)                | **New [APB-003](../../../signals/antipatterns-1998/APB-003.md)**                                                                               | Verify actual technology-to-requirement mismatch, not developer familiarity. Distinct from AR-023's platform-resource budget and DE-001's unnecessary addition                                                                 |
| **Dead End** (64)                        | **New [APB-002](../../../signals/antipatterns-1998/APB-002.md)**                                                                               | Untracked private modifications and unmergeable vendor upgrades, unlike DE-010's inherently abandoned upstream                                                                                                                 |
| **Spaghetti Code** (65–71)               | **[AR-005](../../../signals/architecture/AR-005.md) enriched**, source cited                                                                   | Investigate entangled change drivers and lack of coherent boundaries; valid isolated procedural implementations are exceptions. Now-canonical Refactoring.Guru long-method/large-class smells may be more exact for some cases |
| **Input Kludge** (72)                    | **New [APB-001](../../../signals/antipatterns-1998/APB-001.md)**                                                                               | Misimplementation of a real input grammar; the book's separate GUI feature-matrix variation concerns state transitions and is not automatically a parser defect                                                                |
| **Walking through a Mine Field** (73–74) | **Rejected**                                                                                                                                   | A general warning that software products contain bugs and need tests is not a code-reviewable design mechanism. Do not reproduce historical bug-density claims as modern evidence                                              |
| **Cut-and-Paste Programming** (74–77)    | **[AR-008](../../../signals/architecture/AR-008.md) enriched**, source cited                                                                   | Separate redundant independently owned implementations from textual duplication; RG-CS-014 on `master` covers the latter. One root cause should not produce duplicate findings                                                 |
| **Mushroom Management** (77–78)          | **Rejected**                                                                                                                                   | Isolation of developers from end users is primarily managerial/process behavior; cannot assume a specific code defect from repository absence of direct contact                                                                |

**Visual/source verification:** Chapter 5's Figure 5.2 (controller surrounded by passive data objects) supports the **responsibility-distribution** test for The Blob, not mandatory OOP or an absolute size cutoff. The printed Spaghetti Code example (around p. 69) combines UI setup, database and event behavior in one long implementation. These are case studies, not proof that every long method is a signal.

### New signals — 3

1. [APB-001 — Ad Hoc Input Parser Does Not Implement Its Claimed Grammar](../../../signals/antipatterns-1998/APB-001.md), Chapter 5 Input Kludge.
2. [APB-002 — Privately Modified Dependency Lacks a Sustainable Upgrade Path](../../../signals/antipatterns-1998/APB-002.md), Chapter 5 Dead End.
3. [APB-003 — Entrenched Technology Choice Contradicts Verified Requirements](../../../signals/antipatterns-1998/APB-003.md), Chapter 5 Golden Hammer.

All three have `basis: literature-derived`, distinct diagnosis and exceptions, structured source attribution and explicit `reporter: null`. Their new IDs do not collide with existing AR/DE records or concurrently authored CC/RG records.

### Existing records substantively enriched — 5

- **AR-005:** The Blob and Spaghetti Code — distinguish cohesion and change coupling from size, add incremental remediation context and two chapter-specific publications.
- **AR-012:** Lava Flow — trace old prototypes, undocumented leftovers and dynamic entrypoints; distinguish unneeded code from legitimate rollback paths, cite source.
- **AR-019:** Lava Flow — distinguish actively competing incomplete migrations from genuinely dead artifacts, cite source.
- **AR-008:** Cut-and-Paste Programming — confirm shared semantics and duplicated ownership, preserve Refactoring.Guru overlap boundary, cite source.
- **DE-001:** Boat Anchor — substantive rewrite of evidence, consequences, remediation and exceptions for a genuinely unnecessary/incompatible integrated component, cite source.

### Existing records updated with Supporting Publications only — 1

- **DE-006 — Unused Dependencies:** Boat Anchor supports its narrower, code-visible form; existing detection, remediation and exceptions already suffice.

### Rejected candidates and catalog overlap

- **4 rejected as independent signals:** Continuous Obsolescence (release trend only), Ambiguous Viewpoint (insufficient code-level consequence without evidence), Walking through a Mine Field (generic quality statement), Mushroom Management (managerial process).
- **2 resolved overlap decisions:** Functional Decomposition and Poltergeists do not warrant new book-specific IDs. The merged `RG-CS-017` and `RG-CS-023` provide the closer mechanism; avoid reporting both where they describe the same shell.
- **Cross-branch supporting-publication candidates:** `RG-CS-002` (Large Class), `RG-CS-016` (Dead Code), `RG-CS-014` (Duplicate Code), `RG-CS-017` (Lazy Class), `RG-CS-023` (Middle Man) are now merged into `master`. Their technical boundaries were rechecked against this PR. Add book-specific citations to the canonical records only during a conflict-aware integration, since the current PR branch predates their merge.
- For all 14 book entries, any existing-record changes are counted by **distinct file** rather than number of book headings.

## Batch 1 completion and checks

| Metric                                                        |           Result |
| ------------------------------------------------------------- | ---------------: |
| Numbered chapters analyzed this batch                         |        **5 / 7** |
| Chapter 5 named full/mini-antipatterns examined               |      **14 / 14** |
| New signal documents                                          |            **3** |
| Existing documents substantively enriched                     |            **5** |
| Existing documents cited only                                 |            **1** |
| Rejected independent candidates                               |            **4** |
| Overlap dispositions with canonical signals confirmed         |            **2** |
| Changed signal documents in PR #54, batch 1                   |            **9** |
| Connector-based structural checks of all changed signal files | **9 / 9 passed** |

Structural check: each touched signal has a valid-looking YAML wrapper, stable ID, Problem, Consequences, Detection, Remediation and Exceptions headings, and at least one book-specific structured `supportingPublications` entry using the publisher reference. New IDs are distinct. **These are not executable schema, lint, format or CI checks**; no local checkout or build results are claimed.

## Batch 2 — Chapters 6–7 and Appendices A–D

### Chapter 6 — Software Architecture AntiPatterns (13 / 13 named entries)

| Book entry                                   | Outcome                                                                                                                          | Signal interpretation and duplication decision                                                                                                                                                                                 |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Autogenerated Stovepipe** (printed p. 80)  | **New [APB-004](../../../signals/antipatterns-1998/APB-004.md)**                                                                 | Mechanical publication of fine-grained in-process methods over the network with invalid locality assumptions. Distinct from AR-032, which is primarily microservice/cross-service granularity                                  |
| **Stovepipe Enterprise** (pp. 80–86)         | **New [APB-005](../../../signals/antipatterns-1998/APB-005.md)**; **[AR-006](../../../signals/architecture/AR-006.md) enriched** | Heterogeneous, incompatible contracts for equivalent cross-system capabilities; no blanket prohibition against heterogeneous enterprise technologies                                                                           |
| **Jumble** (pp. 86–87)                       | **AR-006 enriched**                                                                                                              | Domain-specific choices unexpectedly leak into shared components/interfaces; verify concrete change/compatibility effects, not mere presence of vertical variation                                                             |
| **Stovepipe System** (pp. 87–91)             | **APB-005**                                                                                                                      | Many pair-specific adapters for the same interaction model; a shared interface is useful when actual semantics are compatible. Figure 6.7 shows pairwise integration complexity and Figure 6.8 depicts fewer common interfaces |
| **Cover Your Assets** (p. 91)                | **[DO-001](../../../signals/documentation/DO-001.md) enriched**                                                                  | An implementation-facing document lists alternatives but fails to communicate an actual decision or priority. An exploratory RFC with options is not automatically defective                                                   |
| **Vendor Lock-In** (pp. 91–95)               | **New [APB-006](../../../signals/antipatterns-1998/APB-006.md)**                                                                 | Confirm _documented portability/migration needs_ and actual vendor coupling across application contracts; no ban on using native capabilities                                                                                  |
| **Wolf Ticket** (pp. 95–96)                  | **APB-006 enriched with another publication entry**                                                                              | Verify actual standard/interop contract rather than relying on a label; 1998 standards-conformance statistics must not be reused as modern numbers                                                                             |
| **Architecture by Implication** (pp. 97–100) | **[DO-003](../../../signals/documentation/DO-003.md) enriched**                                                                  | Trace material architecture decisions to code/tests; absence of a blueprint alone is not a defect                                                                                                                              |
| **Warm Bodies** (pp. 101–102)                | **Rejected**                                                                                                                     | Personnel skill judgments and staffing policies cannot be reliably inferred from implementation artifacts                                                                                                                      |
| **Design by Committee** (pp. 102–106)        | **[AR-010](../../../signals/architecture/AR-010.md) enriched; new [APB-007](../../../signals/antipatterns-1998/APB-007.md)**     | Speculative interface features vs an already overloaded public contract are different diagnoses. Meeting process itself is not code evidence                                                                                   |
| **Swiss Army Knife** (pp. 107–108)           | **APB-007; AR-010**                                                                                                              | Verify unrelated consumer obligations and change coupling rather than counting methods or prohibiting broad public facades                                                                                                     |
| **Reinvent the Wheel** (pp. 108–113)         | **[AR-008](../../../signals/architecture/AR-008.md) enriched**                                                                   | Inspect maintained existing designs and interfaces before duplicating behavior. Do not force architectural reuse across incompatible domains                                                                                   |
| **The Grand Old Duke of York** (p. 113)      | **Rejected**                                                                                                                     | Hiring and evaluation of 'abstractionists' versus 'implementationists' is personnel policy, not a repository-observable design weakness                                                                                        |

**Source-specific technical qualifications.** The source often presumes CORBA IDL, an enterprise-wide reference architecture and static object-oriented design. These are illustrative historical solutions, not modern mandatory remedies. The Stovepipe interface diagrams (Figures 6.7–6.10) support _actual interface coupling and client substitution_ as an investigation basis; they do not justify a universal enterprise service bus, central contract for every bounded context or a fixed number of adapters.

### Chapter 7 — Software Project Management AntiPatterns (14 / 14 named entries)

| Book entry                               | Outcome                                                   | Evidence threshold                                                                                                                                                                                                                        |
| ---------------------------------------- | --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Blowhard Jamboree** (p. 116)           | **Rejected**                                              | Media/pundit influence on a manager cannot be demonstrated by code alone                                                                                                                                                                  |
| **Analysis Paralysis** (pp. 117–119)     | **Rejected as independent signal**                        | Iteration and decision delay are process history; an unnecessary implementation option is separately covered by AR-010 and needs code evidence                                                                                            |
| **Viewgraph Engineering** (p. 119)       | **Rejected**                                              | Presentations instead of coding are staffing/project activity, not a code defect                                                                                                                                                          |
| **Death by Planning** (pp. 119–126)      | **Rejected**                                              | Overplanned schedules are not an implementable review signal based solely on source code                                                                                                                                                  |
| **Fear of Success** (p. 126)             | **Rejected**                                              | Psychological hypothesis is not a credible engineering code finding                                                                                                                                                                       |
| **Corncob** (pp. 127–131)                | **Rejected**                                              | Personality and working relationships are not repository-based failure mechanisms                                                                                                                                                         |
| **Intellectual Violence** (p. 131)       | **Rejected**                                              | Intimidation by jargon in meetings is not independently inspectable in a code review                                                                                                                                                      |
| **Irrational Management** (pp. 132–135)  | **Rejected**                                              | Habitual managerial indecision is not a demonstrated code-design defect                                                                                                                                                                   |
| **Smoke and Mirrors** (pp. 135–136)      | **Rejected as a distinct signal**                         | A demonstration being misrepresented as production-ready is primarily commercial/expectation management. If demo-only modules actually leak into a deployable runtime, check AR-003; do not infer that deployment from marketing material |
| **Project Mismanagement** (pp. 136–139)  | **[TE-017](../../../signals/testing/TE-017.md) enriched** | Book distinguishes basic integration checks from testing important **error states** and full system behavior. Confirm a missing material negative-path regression test, not 'bad management'                                              |
| **Throw It over the Wall** (pp. 140–141) | **DO-003 enriched**                                       | Verify a concrete gap between disseminated guidance/contracts and implemented responsibilities; documents handed to developers are not inherently defective                                                                               |
| **Fire Drill** (pp. 141–142)             | **Rejected**                                              | Urgent timelines and reactive management cannot be inferred from code; don't reclassify all temporary shortcuts as a new signal                                                                                                           |
| **The Feud** (p. 142)                    | **Rejected**                                              | Personnel conflicts are not suitable code-review claims                                                                                                                                                                                   |
| **E-mail Is Dangerous** (pp. 142–143)    | **Rejected**                                              | Communication etiquette and litigation exposure are not recurring code-level design decisions                                                                                                                                             |

**Context check:** Chapter 7's claim that some named antipatterns have _no exceptions_ is not adopted as an Iron Bro rule. A reviewer still requires a verifiable implementation-level cause, project relevance, expected consequences and context-sensitive remediation. The book's management prescriptions are not used to infer human intent from repository files.

### Appendices A–D — independent coverage checks

- **Appendix A (pp. 144–148), AntiPatterns Synopsis:** Cross-checked the two synopsis tables (**18 full**, **23 mini**) against all **41** individually named entries in Chapters 5–7: Chapter 5 **14**, Chapter 6 **13**, Chapter 7 **14**. Every named entry has an explicit mapping or rejection in this document. No new source-only claim extracted from a summary table when the corresponding original chapter already explains the issue.
- **Appendix B (pp. 148–150), AntiPatterns Terminology:** Reconciled the book's 'forces', 'general form', 'known exceptions', architectural partitions and refactored solutions against Iron Bro's evidence-based diagnostic format. No separate glossary signal.
- **Appendix C (pp. 150–152), Acronyms Used in AntiPatterns:** Screened the technical acronym list. Acronym definitions, by themselves, cannot establish recurrent poor code.
- **Appendix D (pp. 152–156), Bibliography:** Reviewed the cited-work inventory for attribution scope. **No third-party work is represented as independently read or added as a separate Supporting Publication**, merely because it appears in the book's bibliography.

### Batch 2 — actual committed changes

**New signals (4):**

- [APB-004](../../../signals/antipatterns-1998/APB-004.md) — Fine-Grained Local Contract Exposed as Remote API
- [APB-005](../../../signals/antipatterns-1998/APB-005.md) — Point-to-Point Integration Contracts Proliferate Without Shared Semantics
- [APB-006](../../../signals/antipatterns-1998/APB-006.md) — Vendor-Specific Infrastructure Contract Leaks into Application Semantics
- [APB-007](../../../signals/antipatterns-1998/APB-007.md) — Unfocused Multipurpose Interface Imposes Unrelated Consumer Obligations

**Existing signals substantively enriched (6 file paths):** AR-006, AR-008, AR-010, DO-001, DO-003, TE-017. AR-008 was also edited during batch 1, so **count unique changed documents across the full book**, not per batch sums. The same ASP signal may carry more than one book chapter citation when the mechanisms overlap, without duplicating the signal.

**Records with Supporting Publications only (batch 2):** 0. All six existing files received concrete diagnostic clarification as well as citations.

**Rejections by named entry:** Chapter 6 — 2 personnel-only entries; Chapter 7 — 12 management/communication-only entries. Named entries mapped into existing or new signals are not counted as rejections, even if their proposed blanket prescription is rejected.

### Cumulative book coverage and quality gate

| Measure                                                                 |                                                                         Observed result |
| ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------: |
| Numbered book chapters reviewed                                         |                                                                               **7 / 7** |
| Appendices reviewed                                                     |                                                                               **4 / 4** |
| Named antipatterns dispositioned                                        |                                                                             **41 / 41** |
| New signals from the book                                               |                                                                 **7** (APB-001–APB-007) |
| Existing signal documents substantively enriched, unique across batches |                                                                                  **10** |
| Existing signals attribution-only, unique                               |                                                                          **1** (DE-006) |
| Unique signal documents modified                                        |                                                            **18** (7 new + 11 existing) |
| Overall disposition status                                              | **Source analysis and conflict-aware integration complete; executable QA not verified** |

## Remaining integration and validation work

- [x] Review all seven chapters and four appendices with no unnamed or skipped source entries.
- [x] Add book-specific structured Supporting Publications to all actual changed signals and retain stable pre-existing IDs.
- [x] Distinguish code-observable engineering causes from managerial, personnel or marketing practices.
- [x] Recheck the diagnostic boundaries of merged Refactoring.Guru records **RG-CS-002**, **RG-CS-014**, **RG-CS-016**, **RG-CS-017**, **RG-CS-023**; no new duplicate APB signal is justified.
- [x] Reconcile six concurrently modified documents against `master`: retain the current canonical content, add the distinct book-specific diagnostic guidance and publication metadata, and preserve independent author work. Add the relevant AntiPatterns source citations to canonical RG-CS-002, RG-CS-014, RG-CS-016, RG-CS-017 and RG-CS-023 without creating duplicates.
- [x] Re-evaluate semantic overlap against the integrated catalog on `master`; maintain separate diagnosis for large-class, duplicate-code, dead-code, middle-man and lazy-class situations, and do not report the same root cause under multiple signals.
- [ ] Run applicable executable workspace schema/format/lint and CI checks when available. Connector structural inspection is **not** executable CI.
- [ ] Final independent editorial review of this complete PR and its publication links before Ready for Review.
- [x] User explicitly approved merging PR #54 on 2026-12-02.

## Independent content review — 2026-12-02

An independent review inspected all **18/18 signal files** changed by this PR and the available original 157-page PDF. All seven APB signals were checked against the source chapters, the knowledge contract and canonical category list. The five overlapping RG-CS records from merged PR #30 were also inspected for semantic duplication.

- **Substantive editorial corrections:** AR-010 (confirmation of speculative variants, consumer and compatibility evidence), DE-006 (runtime, peer, transitive and tool consumers), DO-001 (audience- and decision-specific evidence), DE-001 (observable need rather than presumed failure to evaluate a dependency), DO-003 (traceability of consequential decisions); APB-001/002/006/007 also received mechanism and verification clarifications.
- **Metadata correction:** DO-001's unsupported `context` category was removed. The new APB signals explicitly declare language/framework independence; their category selections are permitted by the current taxonomy.
- **Source fidelity:** source PDF page citations are distinguished from the retail edition's pagination; the publisher catalogs 310 pages but the uploaded source is 157 PDF pages. The Input Kludge chapter additionally discusses user-interface feature-state coordination, which is not the same mechanism as an ad hoc input parser.
- **Duplicates and boundaries:** AR-005 versus RG-CS-002; AR-008 versus RG-CS-014; AR-012/AR-019 versus RG-CS-016; APB-007 versus AR-010/AR-017; and legacy class shells versus RG-CS-017/023 were checked. Distinct investigation scopes remain explicit; report only one finding per root cause.
- **Validation:** targeted connector-based content checks performed for stable IDs, required sections, current taxonomy, structured book citations and documented evidence gates. No repository executable schema/format/lint/build run has been performed; the source checkout is inaccessible from the execution environment. GitHub CI must not be reported as passing without actual results.
- **Integration reconciliation:** newer `master` was retained for AR-005, AR-006, AR-019, DO-001, DO-003 and TE-017; book-specific detection and publications were grafted onto each without deleting concurrent content. Five canonical RG-CS records received relevant book citations. The integration merge includes `master` as a parent, preserving unrelated advances.

## Merge reconciliation (2026-12-02)

- Added book-specific supporting publications to five previously merged canonical Refactoring.Guru Code Smells records without adding any new overlapping signal IDs.
- Conflict resolution is additive: the latest `master` version of each independently changed canonical signal is kept as the baseline; the relevant book-specific publications and contextual detection guidance are merged into it.
- This PR's historical extraction counts remain **7 new + 11 existing**; the final integration additionally touches **5 existing RG-CS records**, for **23 distinct signal files** introduced or modified by the combined work.
- The executable workspace checks have not been confirmed; do not interpret the earlier connector-based metadata check as a successful build or CI run.
