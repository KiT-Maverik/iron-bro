# AntiPatterns (1998) — Iron Bro source analysis

## Bibliography, source and review constraints

- **Book:** William J. Brown, Raphael C. Malveau, Hays W. McCormick III, Thomas J. Mowbray, *AntiPatterns: Refactoring Software, Architectures, and Projects in Crisis* (John Wiley & Sons, 1998), ISBN **0-471-19713-0** / **978-0-471-19713-3**.
- **Publisher reference / URL used by Supporting Publications:** https://www.wiley-vch.de/en/areas-interest/computing-computer-sciences/computer-science-17cs/object-technologies-17cs6/antipatterns-978-0-471-19713-3
- **Source actually read:** user-supplied 157-page PDF with text, diagrams, examples, seven chapters and four appendices. The PDF is **not** committed to the repository.
- **PR:** [#54](https://github.com/KiT-Maverik/iron-bro/pull/54), branch `content/antipatterns-1998`, based on `master` (not the unrelated, much older `main`). One draft PR for the whole book.
- **Interpretation:** a harmful solution *in context* is distinct from an automatic prohibition; detect inspectable choices in code/configuration/repository artifacts, check consequences and valid exceptions, and recommend justified improvement. The book is from 1998: CORBA, proprietary vendor release practices, compulsory OOP and lex/yacc prescriptions are not timeless standards.
- **Catalog checks:** read the current knowledge contract, taxonomy and representative canonical signals; checked relevant overlapping records in open [Refactoring.Guru PR #30](https://github.com/KiT-Maverik/iron-bro/pull/30). Do not duplicate sibling records in this separate PR.

## Complete book table of contents and coverage

| Part / item | Book's heading | Batch | Status |
| --- | --- | --- | --- |
| Front matter | Foreword; Executive Summary | 1 | Read for framing |
| Part I, Chapter 1 | Introduction to Patterns and AntiPatterns | 1 | Analyzed; no independent code-review signal |
| Part I, Chapter 2 | AntiPatterns Reference Model | 1 | Analyzed; source of context/forces/scale checks, no independent signal |
| Part I, Chapter 3 | Templates for Patterns and AntiPatterns | 1 | Analyzed; informs diagnosis and exceptions, no independent signal |
| Part I, Chapter 4 | Advice for Using AntiPatterns | 1 | Analyzed; warns against indiscriminate fixes, no independent signal |
| Part II, Chapter 5 | Software Development AntiPatterns | 1 | Analyzed; all 14 named full/mini-antipatterns classified below; changes committed |
| Part II, Chapter 6 | Software Architecture AntiPatterns | 2 | Not analyzed yet |
| Part II, Chapter 7 | Software Project Management AntiPatterns | 2 | Not analyzed yet |
| Part III, Appendix A | AntiPatterns Synopsis | 2 / final | Not analyzed yet |
| Part III, Appendix B | AntiPatterns Terminology | 2 / final | Not analyzed yet |
| Part III, Appendix C | Acronyms Used in AntiPatterns | 2 / final | Not analyzed yet |
| Part III, Appendix D | Bibliography | 2 / final | Not analyzed yet |

## Batch 1 — Chapters 1–5

### Chapters 1–4: scope and findings

- **Chapter 1** describes three viewpoints (developer, architect, manager), the difference between patterns and harmful context, and the need to address actual causes rather than merely naming a bad design. Vendor hype and organizational failure rates are not individually detectable software defects. **No signal created.**
- **Chapter 2** establishes root causes, *primal forces* (functionality, performance, complexity, change, resources, technology transfer) and architectural scale. It discusses implementation-dependent interfaces, overcomplicated system contracts, hard-coded deployment assumptions and reinvention. These are useful diagnostic context but are not one additional undifferentiated "bad architecture" signal. Existing architecture/dependency records already cover specific mechanisms. **No independent signal created.**
- **Chapter 3** defines symptoms, consequences, typical causes, exceptions and refactored solutions as parts of a full AntiPattern. It makes context and scope explicit and separates a problematic solution from a remedy. This is guidance on **how to write/evaluate** signals rather than an inspectable repository failure. **No signal created.**
- **Chapter 4** says indiscriminate changes, blame and simultaneous refactoring can cause more harm than the detected problem. This validates Iron Bro's evidence gate, confirmation criteria and contextual exceptions. Team politics are not code evidence. **No signal created.**

### Chapter 5: all named antipatterns, exact dispositions

| Book antipattern (printed pages) | Outcome in PR #54 | Deduplication / context decision |
| --- | --- | --- |
| **The Blob** (42–48) | **[AR-005](../../../signals/architecture/AR-005.md) enriched**, source cited | Detect actual concentration of unrelated responsibilities and passive collaborators, not a class-member threshold. Also overlaps with proposed RG-CS-002 in PR #30 |
| **Continuous Obsolescence** (48–49) | No standalone signal; **rejected** | Vendor release churn itself is not a code-level decision. Existing DE-007/DE-009/DE-010 apply to distinct demonstrated risks, but the source does not prove all of their exact mechanisms |
| **Lava Flow** (49–54) | **[AR-012](../../../signals/architecture/AR-012.md) and [AR-019](../../../signals/architecture/AR-019.md) enriched**, source cited | Obsolete dead artifacts versus unfinished *still-active* migration paths need different evidence; do not double-report. Exact individual dead-code smell RG-CS-016 is in PR #30 |
| **Ambiguous Viewpoint** (54) | No standalone signal; **rejected for insufficient distinct code-level mechanism** | Mixing business, interface and implementation models is suspicious when it causes demonstrable contract confusion; missing or mixed diagrams alone are not a repository defect. Revisit only with independent evidence |
| **Functional Decomposition** (54–57) | No new signal; **overlap deferred to sibling PR #30** | Class-per-operation without independent responsibility may be a needless class; but procedural/functional style is not inherently inferior or disallowed. Compare with RG-CS-017 and AR-009 before any additional record |
| **Poltergeists** (57–60) | No new signal; **overlap deferred to sibling PR #30** | Superfluous short-lived forwarding classes resemble RG-CS-017 (Lazy Class) or RG-CS-023 (Middle Man). Do not ban stateless coordinators, transaction boundaries or thin adapters |
| **Boat Anchor** (60–61) | **[DE-001](../../../signals/dependencies/DE-001.md) enriched; [DE-006](../../../signals/dependencies/DE-006.md) Supporting Publications only** | Only actual repository-integrated unnecessary/unused dependencies qualify; merely procuring unsuitable hardware or software cannot be established from source |
| **Golden Hammer** (61–64) | **New [APB-003](../../../signals/antipatterns-1998/APB-003.md)** | Verify actual technology-to-requirement mismatch, not developer familiarity. Distinct from AR-023's platform-resource budget and DE-001's unnecessary addition |
| **Dead End** (64) | **New [APB-002](../../../signals/antipatterns-1998/APB-002.md)** | Untracked private modifications and unmergeable vendor upgrades, unlike DE-010's inherently abandoned upstream |
| **Spaghetti Code** (65–71) | **[AR-005](../../../signals/architecture/AR-005.md) enriched**, source cited | Investigate entangled change drivers and lack of coherent boundaries; valid isolated procedural implementations are exceptions. PR #30's long-method/large-class smells may be more exact for some cases |
| **Input Kludge** (72) | **New [APB-001](../../../signals/antipatterns-1998/APB-001.md)** | Misimplementation of a real input grammar, not a blanket instruction to adopt parser generators or a generic bug report |
| **Walking through a Mine Field** (73–74) | **Rejected** | A general warning that software products contain bugs and need tests is not a code-reviewable design mechanism. Do not reproduce historical bug-density claims as modern evidence |
| **Cut-and-Paste Programming** (74–77) | **[AR-008](../../../signals/architecture/AR-008.md) enriched**, source cited | Separate redundant independently owned implementations from textual duplication; RG-CS-014 in PR #30 covers the latter. One root cause should not produce duplicate findings |
| **Mushroom Management** (77–78) | **Rejected** | Isolation of developers from end users is primarily managerial/process behavior; cannot assume a specific code defect from repository absence of direct contact |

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

### Rejected and deferred candidates

- **4 rejected as independent signals:** Continuous Obsolescence (release trend only), Ambiguous Viewpoint (insufficient code-level consequence without evidence), Walking through a Mine Field (generic quality statement), Mushroom Management (managerial process).
- **2 deferred sibling-overlap cases:** Functional Decomposition and Poltergeists; inspect canonical lazy/middle-man signals after PR #30 is integrated before adding new records or source citations.
- **Additional sibling citation candidates to reconcile after integration:** RG-CS-002 (Large Class), RG-CS-016 (Dead Code), RG-CS-014 (Duplicate Code), RG-CS-017 (Lazy Class), RG-CS-023 (Middle Man). These are **not changed** in PR #54 while they live in another open PR. This is an explicitly tracked attribution gap, not completed coverage.
- For all 14 book entries, any existing-record changes are counted by **distinct file** rather than number of book headings.

## Batch 1 completion and checks

| Metric | Result |
| --- | ---: |
| Numbered chapters analyzed this batch | **5 / 7** |
| Chapter 5 named full/mini-antipatterns examined | **14 / 14** |
| New signal documents | **3** |
| Existing documents substantively enriched | **5** |
| Existing documents cited only | **1** |
| Rejected independent candidates | **4** |
| Overlap dispositions pending sibling integration | **2** |
| Changed signal documents in PR #54, batch 1 | **9** |
| Connector-based structural checks of all changed signal files | **9 / 9 passed** |

Structural check: each touched signal has a valid-looking YAML wrapper, stable ID, Problem, Consequences, Detection, Remediation and Exceptions headings, and at least one book-specific structured `supportingPublications` entry using the publisher reference. New IDs are distinct. **These are not executable schema, lint, format or CI checks**; no local checkout or build results are claimed.

## Next batch / final review

- [ ] Read **Chapter 6** (Software Architecture AntiPatterns) and **Chapter 7** (Software Project Management AntiPatterns) sequentially; decide signal candidacy from concrete repo evidence and document even rejected entries.
- [ ] Review **Appendices A–D** for cross-reference completeness, terminology and attribution; do not treat uninspected bibliography entries as supporting publications.
- [ ] Reconcile citations against RG-CS-002, RG-CS-014, RG-CS-016, RG-CS-017 and RG-CS-023 only when PR #30 has been integrated or safely coordinated, without copying its files into this PR.
- [ ] Recheck the final catalog for duplicate mechanisms, metadata validity, publication links and no unintended code changes.
- [ ] Run executable workspace checks if an appropriate checkout/CI execution becomes available; record limitations honestly.
- [ ] Keep the PR as **draft** until entire source review and independent final QA, and **do not merge without explicit approval**.
