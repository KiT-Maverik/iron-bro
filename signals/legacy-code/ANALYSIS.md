# Book analysis tracker — Working Effectively with Legacy Code

## Publication

- **Author:** Michael C. Feathers
- **Title:** _Working Effectively with Legacy Code_
- **Edition:** First; first printing September 2004; copyright © 2005 Pearson Education
- **Publisher:** Prentice Hall PTR / Pearson
- **ISBN:** 0-13-117705-2; ISBN-13 9780131177055
- **Official link:** https://www.pearson.com/en-us/subject-catalog/p/Feathers-FEATHERS-WORK-EFFECT-LEG-CODE-p-1/P200000008984/9780131177055
- **Material reviewed:** user-supplied full book PDF, 458 pages including front matter, appendix and index
- **Workflow:** five numbered chapters per batch; one draft PR for all batches; chapter tracking, semantic deduplication and Supporting Publications attribution

## Table of contents and coverage

| Chapter  | Name                                                             | Status / outcome                                                                                                                         |
| -------- | ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| 1        | Changing Software                                                | **Reviewed (batch 1)** — preserve existing behavior; existing CC-023/CC-037 and CI-001 cover actionable risks; no new independent signal |
| 2        | Working with Feedback                                            | **Reviewed (batch 1)** — enriched TE-002, TE-004, TE-006, CI-001; no duplicate quick-feedback signal                                     |
| 3        | Sensing and Separation                                           | **Reviewed (batch 1)** — new LC-001 (sensing), LC-002 (separation); enriched TE-006                                                      |
| 4        | The Seam Model                                                   | **Reviewed (batch 1)** — new LC-003 (opaque substitution), LC-004 (variant complexity); seams are techniques, not problems by themselves |
| 5        | Tools                                                            | **Reviewed (batch 1)** — enriched TE-020 with fresh test fixtures; CC-037 already covers refactoring-tool behavioral risk                |
| 6        | I Don't Have Much Time and I Have to Change It                   | **Reviewed (batch 2)** — sprout/wrap techniques; AR-005 enriched; integration call sites need separate validation                        |
| 7        | It Takes Forever to Make a Change                                | **Reviewed (batch 2)** — new LC-005; CI-004 enriched; lag time is covered by CI-001                                                      |
| 8        | How Do I Add a Feature?                                          | **Reviewed (batch 2)** — TDD and inheritance-based extension; no universal TDD/LSP signal; overlaps with open PR #30                     |
| 9        | I Can't Get This Class into a Test Harness                       | **Reviewed (batch 2)** — LC-002 and TE-006 enriched; constructor/global/parameter problems largely covered                               |
| 10       | I Can't Run This Method in a Test Harness                        | **Reviewed (batch 2)** — LC-001, LC-002, TE-006 and AR-017 enriched; sealed vendor API boundaries cross-map to PR #31                    |
| 11       | I Need to Make a Change. What Methods Should I Test?             | **Reviewed (batch 3)** — new LC-006, enriched LC-001; impact-path reasoning and false-positive lifecycles                                |
| 12       | I Need to Make Many Changes in One Area                          | **Reviewed (batch 3)** — enriched TE-002 and AR-005; interception/pinch points as test selection techniques                              |
| 13       | I Need to Make a Change, but I Don't Know What Tests to Write    | **Reviewed (batch 3)** — new LC-007, enriched TE-021; cross-PR CC-023/CC-037 follow-up                                                   |
| 14       | Dependencies on Libraries Are Killing Me                         | **Reviewed (batch 3)** — enriched LC-002 and TE-006; overlaps with PR #31 CC-031/CC-032                                                  |
| 15       | My Application Is All API Calls                                  | **Reviewed (batch 3)** — enriched AR-005, TE-006, LC-002; core business responsibility versus API mechanics                              |
| 16       | I Don't Understand the Code Well Enough to Change It             | **Reviewed (batch 4)** — AR-012 publication-only; scratch refactoring and sketches are investigation techniques, not new defects         |
| 17       | My Application Has No Structure                                  | **Reviewed (batch 4)** — enriched AR-006 with demonstrable architectural drift; do not demand prescribed diagrams                        |
| 18       | My Test Code Is in the Way                                       | **Reviewed (batch 4)** — enriched AR-003 and AR-004 with deployment/test-navigation criteria; naming/location preferences excluded       |
| 19       | My Project Is Not Object Oriented. How Do I Make Safe Changes?   | **Reviewed (batch 4)** — enriched LC-001, LC-002, LC-003, LC-004 and TE-006; procedural programming and test-only seams are not defects  |
| 20       | This Class Is Too Big and I Don't Want It to Get Any Bigger      | **Reviewed (batch 4)** — enriched AR-005 and AR-017; client-specific interface already owned by CA-001 in PR #38                         |
| 21       | I'm Changing the Same Code All Over the Place                    | **Reviewed (batch 5)** — AR-015 enriched; existing Refactoring.Guru duplication and CC-028 overlap                                       |
| 22       | I Need to Change a Monster Method and I Can't Write Tests for It | **Reviewed (batch 5)** — AR-005 and TE-006 enriched; existing large-method / code-smell signals                                          |
| 23       | How Do I Know That I'm Not Breaking Anything?                    | **Reviewed (batch 5)** — source cross-reference to existing CC-037 (open PR #31); compiler can miss dispatch changes                     |
| 24       | We Feel Overwhelmed. It Isn't Going to Get Any Better            | **Reviewed (batch 5)** — team/process improvement rather than an independent code defect                                                 |
| 25       | Dependency-Breaking Techniques                                   | **Reviewed (batch 5)** — techniques mapped to LC-001, LC-002, LC-003, TE-020; no blanket new signals                                     |
| Appendix | Refactoring                                                      | Not reviewed — appendix analysis after main chapters                                                                                     |
| Glossary | Glossary                                                         | Not reviewed for semantic candidate definitions                                                                                          |

## Batch 1 — Chapters 1–5

**New:** LC-001, LC-002, LC-003, LC-004 (4). **Existing enhanced / cited:** TE-002, TE-004, TE-006, TE-020, CI-001 (5). **Candidates not promoted:** 7 of the original 11 candidates; mapped to existing records or combined into a more precise signal.

### Candidate mapping

| Candidate discussed                              | Decision                               | Reason                                                                                           |
| ------------------------------------------------ | -------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Modifying behavior without regression protection | Existing CC-023 / CC-037 (open PR #31) | Same underlying contract-protection problem; cross-PR publication addition pending               |
| Missing fast regression feedback                 | Existing CI-001, TE-004                | Outcome and test-tier mechanics already defined                                                  |
| Integration tests masquerading as unit tests     | Existing TE-002, TE-004                | Meaningful concern is unnecessary scope and lack of fast selection, not the test name            |
| Overreliance on end-to-end tests                 | Existing TE-002 / TE-004               | Preserve necessary cross-system tests, address inappropriate default scope                       |
| Excessive transitive dependencies block tests    | Existing TE-006 and new LC-002         | LC-002 is narrowly about executing independently relevant logic when infrastructure is hardwired |
| Unobservable external side effects               | **New LC-001**                         | Sensing is independently actionable even when the component can execute                          |
| Hardwired dependencies without seams             | **New LC-002**                         | Separation specifically focuses on mandatory unrelated infrastructure                            |
| Excessive conditional compilation                | **New LC-004**                         | Only when supported variants have material divergent behavior and unmanaged verification         |
| Implicit dependency substitution                 | **New LC-003**                         | Link/classpath substitution is acceptable; _opaque, unverified_ substitution is the issue        |
| Unsafe behavior-preserving refactoring           | Existing CC-037 (open PR #31)          | Same risk; add publication to its owner after integration                                        |
| Shared mutable state between tests               | Existing TE-020                        | Shared-state order dependence is already covered; added book citation                            |

### Explicit exclusions

- Do **not** introduce a signal enforcing `0.1s` per unit test, forbidding file system/network/database use in all tests, or requiring all tests be unit tests. Those are dated or contextual heuristics.
- Do **not** enforce a particular framework (JUnit, CppUnitLite, FIT) or promote every proposed seam/refactoring technique into a defect.
- Link/preprocessor seams are legitimate in some language environments; flag only demonstrated opacity, behavioral risk or disproportionate complexity.
- Tests with fakes must not be claimed to prove hardware or integration compatibility.

### Cross-PR dependencies / unresolved

- PR #31 currently owns CC-023 and CC-037; add this book's corresponding chapters to those records once the PR is integrated, rather than copying unmerged signal records.
- Revisit new signals against all open source-derived PRs before final review to avoid duplicate signals when branches are integrated.
- No executable repository CI/test run was performed during this batch. Validate against an executable checkout/CI before marking Ready for Review.

## Batch 2 — Chapters 6–10

**New:** LC-005 (1). **Existing records further enriched or credited:** CI-004, AR-005, AR-017, TE-006 (4). **Previously created signals additionally enriched:** LC-001 and LC-002 (2). Five numbered chapters were reviewed, including those yielding no independent signal.

| Chapter | Source insight                                                                                                                                                                                                                                                | Deduplication / outcome                                                                                                                                                                  |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 6       | Sprout Method/Class and Wrap Method/Class permit localized feature additions where the original change point is unsafe to restructure (pp. 57–76). The original caller's use of the new code is **not** automatically verified by tests of the sprouted code. | AR-005 enriched; CC-023/CC-037 remain broader existing coverage. No new categorical signal requiring every change to be sprouted or wrapped.                                             |
| 7       | Lag time and implementation-level coupling can turn a tiny edit into a broad recompilation (pp. 77–85).                                                                                                                                                       | New LC-005 for a specific, measurable code-dependency fan-out. CI-004 covers unrelated CI build scope; CI-001 already covers slow feedback.                                              |
| 8       | Test-driven feature addition and Programming by Difference through subtyping can safely introduce a variant, but excessive overrides and violations of substitutability can require redesign (pp. 87–104).                                                    | Existing architecture/Refactoring.Guru overlap; avoid a universal TDD or inheritance prohibition. Source cross-citation with PR #30 after integration.                                   |
| 9       | Constructor side effects, hidden global collaborators, concrete unconstructible parameters, include chains and nested fixture graphs block isolated instantiation (pp. 105–136).                                                                              | Enriched LC-002, TE-006. CC-035/CC-048 in open PR #31 overlap with constructor/global provider ownership, so no copies.                                                                  |
| 10      | Private method access, sealed framework types, GUI-coupled commands and unobservable side effects complicate focused testing (pp. 137–150).                                                                                                                   | Enriched LC-001, LC-002, TE-006 and AR-017; CC-031 covers uncontrolled vendor API leakage in open PR #31. No blanket rule to remove `final`/`sealed` or expose private methods publicly. |

### Diagnostic boundaries preserved

- Technique choices (TDD, sprouting, wrapping, passing null in a test, introducing an interface or an override) are **possible remedies**, not automatic defects.
- Test coverage for the newly extracted behavior does not by itself prove its wiring in the original caller; verify relevant integration behavior when consequential.
- A singleton or static/global access is not defective without a meaningful ownership, lifecycle, state or testability risk.
- Distinguish source-level recompilation fan-out (LC-005) from incorrect CI job scope (CI-004).

### Cross-PR follow-ups (not duplicated here)

- PR #31: CC-023, CC-037, CC-035, CC-048 and CC-031 may receive book references once integrated.
- PR #30: source evidence about inheritance and substitutability from Chapter 8 can support an existing inheritance misuse signal if semantically equivalent.

## Batch 3 — Chapters 11–15

**New:** LC-006, LC-007 (2). **Pre-existing signals substantively enriched and cited:** TE-002, TE-006, AR-005, TE-021 (4 distinct). **This PR's previously introduced signals enriched:** LC-001 and LC-002 (2 distinct). No source-derived signal is added just because the book describes a testing technique or API wrapper.

| Chapter                                  | Evidence and candidate triage                                                                                                                                                                                                                                                                                                 | Outcome                                                                                                                                                                                                             |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 11 — Effect reasoning                    | Return values, externally modified parameter aliases, and static/global state can propagate changes far beyond a call site (pp. 151–171). An externally retained mutable list is shown as **hypothetically unsafe**, but tracing its actual creation/use reveals the example is not mutated after construction (pp. 153–157). | **New LC-006** requires a real post-handoff mutable alias and observable invariant/contract risk; **LC-001** gains effect tracing. No automatic prohibition on mutable references or a new rule requiring sketches. |
| 12 — Interception and pinch points       | Testing close to a change reduces ambiguity; a well-chosen high-level interception point can characterize a cluster, but mini-integration unit tests eventually become costly (pp. 173–184). Figures 12.5–12.7 demonstrate when one pinch point does and does not cover every effect.                                         | **TE-002 / AR-005 enriched.** No duplicate of CC-023 or CC-037 for test-point selection; impact graph is diagnostic technique.                                                                                      |
| 13 — Characterization and targeted tests | Characterization documents **actual** legacy behavior without claiming it is the **intended** behavior (pp. 185–190). Disputed outcomes should be clarified, and targeted inputs need to exercise affected paths and conversions (pp. 190–195).                                                                               | **New LC-007** for evidenced misclassification of a disputed legacy baseline as a requirement; **TE-021** receives conversion-sensitive fixture criteria. Broader test gaps map to PR #31 CC-023/CC-037.            |
| 14 — Vendor-library dependencies         | Uncontrolled external APIs may make separation/fakes hard; sealed/final and singleton constraints are mentioned as historical obstacles, not categorical defects (pp. 197–198).                                                                                                                                               | **LC-002 / TE-006 enriched**; CC-031/CC-032 in open PR #31 already own broad vendor contract/coupling signals. No new universal ban on sealed classes.                                                              |
| 15 — API-heavy applications              | Separate a core application's meaningful policy and state transformation from send/receive and scheduling mechanics. The book compares API Skin-and-Wrap with Responsibility-Based Extraction (pp. 199–207); Figure 15.1 shows the mailing-list responsibilities.                                                             | **AR-005 / TE-006 / LC-002 enriched**; API leakage maps to CC-031 and need for regression evidence to CC-032. A one-to-one wrapper is not mandatory.                                                                |

### Candidates not promoted as independent signals

- **Affect analysis not performed**: agent investigation practice, not independently a repository defect without material missing verification; existing CC-023/CC-037 cover the risk.
- **Pinch point not used**: a choice of test arrangement, not proof of an inadequate suite. TE-002 already covers disproportionate test scope.
- **Moved code has no targeted branch/conversion test**: CC-037 and TE-021 cover meaningful assertions, wiring and input representativeness; no duplicate generic signal.
- **Vendor classes are final/sealed or have nonvirtual methods**: language/interface design constraints; require demonstrated testability or change issue, not blanket condemnation.
- **Application makes frequent API calls**: not itself a defect; investigate whether separately meaningful policy is buried (AR-005 / TE-006) or vendor contracts leak across boundaries (CC-031).

### Cross-PR attribution to reconcile

- **PR #31**: CC-023 (high-risk behavior test protection), CC-037 (behavior-preserving refactoring), CC-031 (vendor API leakage), CC-032 (consumer-specific external API tests), plus CC-048 where global mutable provider ownership truly overlaps. Add book chapters after that branch's integration, without copying its draft records.
- **PR #30**: check related code-smell signals only when they describe the same underlying issue; do not create a proxy document solely to cite the book.

### Verification and limitations

- Reviewed the user-supplied PDF's chapter text and representative figures (12.7 on printed p. 181; 15.1 on printed p. 204), not only headings.
- All findings describe **conditional agent-review signals**, not proven defects in an actual repository.
- Executable formatting, build, and repository CI remain unrun; structural verification and GitHub commit checks are separate.

## Batch 4 — Chapters 16–20

**New signals: 0.** All applicable source-derived findings in these five chapters map to existing work. **Substantively enriched and attributed pre-existing signals: 6 distinct** (AR-003, AR-004, AR-005, AR-006, AR-017, TE-006). **Supporting Publications only: 1** (AR-012). **Previously created in this PR and further enriched: 4 distinct** (LC-001–LC-004).

| Chapter                                        | Source-based review                                                                                                                                                                                                                                                                                                                                                                       | Catalog action                                                                                                                                                                                                                                                               |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 16 — Understand the code (printed pp. 209–213) | Sketching, listing markup and scratch refactoring are techniques to explore effects and responsibilities. **Scratch refactoring is explicitly experimental and discarded** rather than a safe untested production change. The chapter also recommends removing genuinely unused code (p. 213).                                                                                            | Added book to **AR-012** only; CC-037 in open PR #31 already covers unsafe behavior-preserving changes. No signal that prohibits working without UML or mandates sketches.                                                                                                   |
| 17 — Application structure (pp. 215–225)       | Teams fall back on known 'hack points' instead of clear responsibility boundaries; an architect's conception can drift from actual code. Simple architecture stories, CRC cards and conversational review are investigative techniques, not compulsory architecture artifacts.                                                                                                            | **AR-006** now probes demonstrable mismatches between the current shared model and actual responsibility placement, with legitimate exceptions. No duplicate generic 'architecture has no structure' signal.                                                                 |
| 18 — Test code organization (pp. 227–229)      | Test naming and proximity influence navigation, while deployment constraints may require excluding test binaries even when sources are colocated. Feathers explicitly accepts multiple naming/location arrangements.                                                                                                                                                                      | **AR-004** adds evidence-based navigation criteria. **AR-003** checks real unnecessary test-only code in production bundles, not source proximity. No Test-prefix or colocation mandate.                                                                                     |
| 19 — Procedural legacy code (pp. 231–244)      | A simple C function with controllable inputs may already be testable; a network-notification call may need a link seam or test-only macro. Chapter examples distinguish suppressing I/O from asserting requested effects.                                                                                                                                                                 | **LC-001, LC-002, LC-003, LC-004** and **TE-006** enriched with C-specific diagnosis and false-positive boundaries. No universal 'procedural code is bad' or '`#ifdef TESTING` is bad' signal.                                                                               |
| 20 — Overlarge classes (pp. 245–268)           | Responsibility groups emerge from method and field usage, shared change drivers and clients' requested capabilities, not numeric size. **Figure 20.6 (printed p. 255)** groups a Reservation feature graph. **Figure 20.13 (printed p. 263)** introduces `JobController` as a consumer-specific interface for `ScheduledJob`, separating interface-level coupling from internal cohesion. | **AR-005** gains method/field cluster diagnostics and incremental extraction guidance. **AR-017** gains extraction-related API-widening risk. Broad interface coupling is already **CA-001** in open PR #38; large-class smell exists in open PR #30. No duplicates created. |

### Candidate triage: 11 rejected as separate signals

- **Covered elsewhere (6):** unverified scratch refactoring (CC-037, PR #31); architecture drift as a separate signal (AR-006/AR-005); deployed test-only code as an independent signal (AR-003); blanket disallowance of test seam macros (LC-003/LC-004); broad public provider interfaces (CA-001, PR #38); large-class decomposition without regression evidence (CC-037 and AR-005).
- **Not qualifying as defects (5):** missing scratch sketches/UML; absence of a particular system-story/CRC technique; different legitimate test naming/directory layout; procedural implementation without OO classes; numerical class-size threshold by itself.

### Cross-PR supporting publication to apply after integration

- **PR #31:** CC-037 (Ch. 16 / Ch. 20 behavior-preserving refactor verification) and CC-023 where high-risk behavior lacks appropriate protection.
- **PR #30:** Refactoring.Guru Large Class and related responsibility/code-smell records (Ch. 20) if the definition matches.
- **PR #38:** CA-001 _Consumers Coupled to Unused Provider Capabilities_ (Ch. 20, particularly printed p. 263, Figure 20.13 and Interface Segregation Principle). Do **not** create a duplicate in this PR or silently modify the stacked PR branch.

### Verification

The original uploaded PDF chapter text and visual examples (especially Figure 20.6 and Figure 20.13) were inspected. All touched signals cite the publication; the existing schema, stable IDs and human/AI attribution were retained. Normalized obsolete `context` and `skills` category tags in AR-004/AR-006 to current permitted taxonomy. Executable repository checks and independent editorial review remain outstanding.

## Batch 5 — Chapters 21–25

**New signals: 0.** The book's last five chapters refine the recognition and remediation of defects already represented in Iron Bro; techniques and workflows are not reportable issues by themselves.

**Existing records substantively enriched:** AR-015 (one shared behavior/invariant maintained in multiple places), AR-005 (sequential and tangled monster-method responsibilities), TE-006 (actual testability obstacles in monster methods), TE-020 (global test seam leakage). **This PR's existing signals enriched:** LC-001 (sensing fake must assert the effect), LC-002 (choose an actual separation boundary), LC-003 (verify link/runtime test-vs-production resolution). **No new LC IDs** were created.

| Chapter                                                                                 | Specific source evidence and diagnostic boundary                                                                                                                                                                                                                                                                                                                                                                                                                    | Catalog decision                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **21 — I'm Changing the Same Code All Over the Place** (printed pp. 269–287)            | `AddEmployeeCmd` and `LoginCommand` independently encode command framing, field terminators and sizes. **Figure 21.1 (p. 272)** shows parallel implementations; changing the shared field terminator would otherwise require multiple edits (p. 286). Feathers incrementally centralizes shared operations after characterization tests.                                                                                                                            | Enriched **AR-015** to check for independently maintained _shared protocol invariants_, not merely superficial similarity. Refactoring.Guru **Duplicate Code** / **Shotgun Surgery** in open PR #30 and **CC-028** in open PR #31 overlap; add book attribution to owner records after integration, not copies here. No universal requirement for inheritance or polymorphism.                                                                               |
| **22 — I Need to Change a Monster Method and I Can't Write Tests for It** (pp. 289–307) | Bulleted methods consist of long sequential regions (**Figure 22.1, p. 291**); snarled methods have entangled nested control flow and dependencies. Chapter discusses reliable tool-assisted extraction, manual sensing variables, method objects and skeletonizing.                                                                                                                                                                                                | Enriched **AR-005** with responsibility/scope criteria and staged extraction; **TE-006** with narrowly evidenced testability blockers. Refactoring.Guru **Long Method / Large Class** in open PR #30 owns the generic smell. No line-count-only signal.                                                                                                                                                                                                      |
| **23 — How Do I Know That I'm Not Breaking Anything?** (pp. 309–317)                    | Hyperaware single-goal editing, preserving signatures and compiler-guided refactoring can limit risk. **Compiler success does not prove behavioral equivalence**: removing an override may silently fall back to a superclass implementation (p. 316); changes to C++ non-virtual dispatch during interface extraction are also illustrated in Ch. 25 (pp. 367–368).                                                                                                | Existing **CC-037** (PR #31) already covers a supposedly behavior-preserving refactor without credible verification. Record source attribution follow-up; do **not** invent a signal making mandatory pair programming, every intermediate full test run, or compiler usage itself a defect.                                                                                                                                                                 |
| **24 — We Feel Overwhelmed. It Isn't Going to Get Any Better** (pp. 319–322)            | Discusses team morale, working in small increments, and the risk of rewriting an old system while the active system continues evolving.                                                                                                                                                                                                                                                                                                                             | **0 signal edits.** Organizational outcomes or a migration program are not automatically detectable code-quality defects. If code includes competing, stale implementations, investigate **AR-008 / AR-019** with concrete evidence rather than a new generic morale or big-rewrite signal.                                                                                                                                                                  |
| **25 — Dependency-Breaking Techniques** (pp. 325–413)                                   | Catalog of concrete, language-specific refactoring techniques, not an indictment of code that does not use them. Covers parameter/constructor seams; extracting interfaces, implementers, method objects; wrapping or overriding calls/getters/factories; controlling global providers; link substitution, definition completion, function pointers, template redefinition and runtime text redefinition. Some techniques are temporary and intentionally invasive. | Enriched **LC-002** with how to choose a seam for an actual blocker (e.g. _Adapt Parameter_, _Extract Interface_, _Parameterize Constructor_); **LC-003** with test/production identity for _Definition Completion_, _Link Substitution_, Ruby _Text Redefinition_; **LC-001** with recording fakes; **TE-020** with restoration/isolation of static providers and runtime method patches. Do not turn each of Feathers's techniques into a new code signal. |

### Technique mapping for Chapter 25 (not signal generation)

- **Substitution and seam methods:** `Definition Completion`, `Link Substitution`, `Template Redefinition`, `Text Redefinition`, `Replace Function with Function Pointer` → LC-003 for _opaque/unverified_ selection, TE-020 for _leaked test-global substitution_, LC-004 for only genuinely unmanaged compile-time variants.
- **Separating an untestable dependency:** `Adapt Parameter`, `Extract Interface`, `Extract Implementer`, `Parameterize Constructor`, `Parameterize Method`, `Primitivize Parameter`, `Introduce Instance Delegator` → LC-002 or TE-006 when an independently meaningful operation truly cannot be exercised without irrelevant infrastructure.
- **Controlled access to hardwired dependencies:** `Extract and Override Call`, `Extract and Override Factory Method`, `Extract and Override Getter`, `Subclass and Override Method`, `Replace Global Reference with Getter`, `Introduce Static Setter`, `Encapsulate Global References` → LC-002 for separation; LC-001 for observability; TE-020 / CC-048 for confirmed cross-test or process-wide state hazards.
- **Structure/encapsulation transformations:** `Break Out Method Object`, `Expose Static Method`, `Pull Up Feature`, `Push Down Dependency`, `Supersede Instance Variable` → AR-005 / TE-006 if responsibility/testability boundaries are the actual issue; CC-037 if a substantial behavior-preserving transformation lacks credible checks. A newly public helper may implicate AR-017 only if it becomes a supported external contract.

### Explicit rejected candidates

- Duplicate command encoding → existing AR-015 plus Refactoring.Guru duplicate behavior; not a new LC signal.
- Monster method / excessive size → existing AR-005 / TE-006 / Refactoring.Guru Long Method; no rule based on numeric line count or indentation alone.
- Compiler-guided edits without a full test suite → CC-037 requires concrete unverified behavior; compiler usage alone is not a smell.
- Absent pair programming → a collaboration choice, not a code defect.
- Large-scale legacy rewrite / demoralized team → organizational or migration risk, not a direct signature in code.
- Absence of factories, interfaces, DI, virtual methods, preprocessor seams, fakes, etc. → choices of technique, not signals without actual testability or behavioral risk.
- C++ dispatch changing when a non-virtual method becomes virtual (p. 368) → a **specific refactoring hazard**, covered by CC-037's verified-behavior criterion rather than a generic code-style prohibition.
- Unscoped static test provider or monkey-patching → existing TE-020 / CC-048; testability changes require clear restoration and actual leakage evidence.

### Cross-PR reconciliation as of 2026-12-02

- **PR #30:** still open draft; owns Refactoring.Guru duplicate-code, shotgun-surgery and long-method records for Chapters 21–22. Add source references after integration without copying files into this PR.
- **PR #31:** still open draft; owns CC-028 (extension/change direction), CC-037 (safe refactor), and CC-048 (mutable global provider). Chs. 21, 23, 25 may add evidence after integration.
- **PR #38:** merged _into PR #31's Clean Code branch_, not into master; CA-001 is therefore still dependent on PR #31 integration. This corrects the earlier batch's description of #38 as open. Do not copy CA-001 into PR #46.

### Validation boundary

- Source text and examples from user-supplied PDF checked, including rendered Figures 21.1 and 22.1 and the C++ non-virtual dispatch example on printed p. 367.
- All changes are editorial documentation and citations, not runtime code.
- Structural signal checks and GitHub checks are tracked separately; executable format/type/lint/build and independent final content audit remain to be done.

**All 25 numbered chapters reviewed. Next stage: Appendix (Refactoring), then the full-book independent review and executable checks.
