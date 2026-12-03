# xUnit Test Patterns — Iron Bro signal extraction and coverage

## Bibliography and scope

- **Book:** Gerard Meszaros, _xUnit Test Patterns: Refactoring Test Code_, 1st ed., Addison-Wesley Professional / Pearson Education, 2007.
- **ISBN:** 978-0-13-149505-0.
- **Canonical publication link:** https://www.informit.com/store/xunit-test-patterns-refactoring-test-code-9780131495050
- **Source analyzed:** user-provided 948-page PDF (printed pagination is used below).
- **Base catalog:** `master`; other active signal PR branches consulted for semantic collisions, especially #31.
- **Batch size:** 5 consecutive numbered chapters; one draft PR for the full book.

This is a review-signal extraction log, not a claim that every named testing pattern should be inverted into a prohibition. The source is authoritative for what Meszaros describes, but recommendations are treated as contextual, not universal mandates.

## Table of contents and progress

Front matter: Visual Summary of the Pattern Language; Foreword; Preface; Acknowledgments; Introduction; Refactoring a Test.

### Part I — The Narratives

| Chapter | Title                                  | Status             |
| ------- | -------------------------------------- | ------------------ |
| 1       | A Brief Tour                           | Analyzed — batch 1 |
| 2       | Test Smells                            | Analyzed — batch 1 |
| 3       | Goals of Test Automation               | Analyzed — batch 1 |
| 4       | Philosophy of Test Automation          | Analyzed — batch 1 |
| 5       | Principles of Test Automation          | Analyzed — batch 1 |
| 6       | Test Automation Strategy               | Analyzed — batch 2 |
| 7       | xUnit Basics                           | Analyzed — batch 2 |
| 8       | Transient Fixture Management           | Analyzed — batch 2 |
| 9       | Persistent Fixture Management          | Analyzed — batch 2 |
| 10      | Result Verification                    | Analyzed — batch 2 |
| 11      | Using Test Doubles                     | Analyzed — batch 3 |
| 12      | Organizing Our Tests                   | Analyzed — batch 3 |
| 13      | Testing with Databases                 | Analyzed — batch 3 |
| 14      | A Roadmap to Effective Test Automation | Analyzed — batch 3 |

### Part II — The Test Smells

| Chapter | Title           | Status             |
| ------- | --------------- | ------------------ |
| 15      | Code Smells     | Analyzed — batch 3 |
| 16      | Behavior Smells | Analyzed — batch 4 |
| 17      | Project Smells  | Analyzed — batch 4 |

### Part III — The Patterns

| Chapter | Title                           | Status                 |
| ------- | ------------------------------- | ---------------------- |
| 18      | Test Strategy Patterns          | Analyzed — batch 4     |
| 19      | xUnit Basics Patterns           | Analyzed — batch 4     |
| 20      | Fixture Setup Patterns          | Analyzed — batch 4     |
| 21      | Result Verification Patterns    | Analyzed — batch 5     |
| 22      | Fixture Teardown Patterns       | Analyzed — batch 5     |
| 23      | Test Double Patterns            | Analyzed — batch 5     |
| 24      | Test Organization Patterns      | Analyzed — batch 5     |
| 25      | Database Patterns               | Analyzed — batch 5     |
| 26      | Design-for-Testability Patterns | Analyzed — final batch |
| 27      | Value Patterns                  | Analyzed — final batch |

### Part IV — Appendixes

A. Test Refactorings; B. xUnit Terminology; C. xUnit Family Members; D. Tools; E. Goals and Principles; F. Smells, Aliases, and Causes; G. Patterns, Aliases, and Variations. Closing reference material: Glossary, References, Index. The appendixes and introductory material will be cross-checked during final coverage audit; they are not counted as numbered chapters.

## Batch 1: Chapters 1–5

### Chapter 1 — A Brief Tour (pp. 3–8)

Read the minimal automation strategy across development, customer tests, unit tests, design for testability, and organization. **New:** TE-030 (self-checking result verification). **Existing:** TE-004 and TE-006 received publication attribution only; TE-017 received additional negative-path detection and remediation guidance. The book's preferred workflow (test-first and a particular class-oriented organization) is not automatically an Iron Bro signal.

### Chapter 2 — Test Smells (pp. 9–17)

Read project-level, behavior and code smells and traced their relationships to underlying causes. **New:** TE-025 (Assertion Roulette), TE-026 (Obscure Test), TE-027 (Conditional Test Logic), TE-028 (Context/Data Sensitivity), TE-029 (Test Logic in Production), TE-031 (Test Code Duplication), TE-032 (Slow Tests). **Existing:** TE-005 (Lost Tests), TE-011 (interface/behavior sensitivity), TE-013 (test overlap), TE-020 (Interacting Tests). The source provides an overview; later detailed smell chapters will be revisited for omissions, aliases, false positives and stronger diagnostic criteria.

### Chapter 3 — Goals of Test Automation (pp. 19–29)

Evaluated automated checks as specification, safety net, documentation and defect-localization support, as well as repeatability and maintenance costs. **New:** TE-030, TE-032 and additional support for TE-026, TE-031. **Existing:** TE-002 (cohesive scope), TE-004 (focused feedback), TE-012 (misplaced confidence in doubles), TE-013 (overlap), TE-017 (missing risk-relevant cases), TE-021 (fixture fidelity). No arbitrary coverage targets or mechanical one-test-per-line rules extracted.

### Chapter 4 — Philosophy of Test Automation (pp. 31–37)

Examined test-first/test-last, tests/examples, incremental/all-at-once, outside-in/inside-out, state/behavior verification and fixture strategies. **New:** none independently justified. These are design choices requiring context, not automatically defects. Their dangers contribute diagnostic caveats to TE-011 and TE-012.

### Chapter 5 — Principles of Test Automation (pp. 39–48)

Checked design for testability, front-door verification, expressive tests, representative doubles, independent fixtures, isolation, avoiding shipped test-only logic and verifying cohesive contracts. **New:** TE-027, TE-029 and stronger justification for TE-025, TE-026, TE-028. **Existing:** TE-002, TE-006, TE-011, TE-012, TE-020 and TE-021. The author's preferences around TDD, one assertion per test, object design and exact test length were **not** elevated into universal rules.

## Actual catalog modifications — batch 1

### Eight new signals

- [TE-025](../../../signals/testing/TE-025.md)
- [TE-026](../../../signals/testing/TE-026.md)
- [TE-027](../../../signals/testing/TE-027.md)
- [TE-028](../../../signals/testing/TE-028.md)
- [TE-029](../../../signals/testing/TE-029.md)
- [TE-030](../../../signals/testing/TE-030.md)
- [TE-031](../../../signals/testing/TE-031.md)
- [TE-032](../../../signals/testing/TE-032.md)

### Six existing signals substantively enriched

- [TE-011](../../../signals/testing/TE-011.md) — added source-specific investigation / remediation guidance plus Supporting Publications
- [TE-012](../../../signals/testing/TE-012.md) — added source-specific investigation / remediation guidance plus Supporting Publications
- [TE-013](../../../signals/testing/TE-013.md) — added source-specific investigation / remediation guidance plus Supporting Publications
- [TE-017](../../../signals/testing/TE-017.md) — added source-specific investigation / remediation guidance plus Supporting Publications
- [TE-020](../../../signals/testing/TE-020.md) — added source-specific investigation / remediation guidance plus Supporting Publications
- [TE-021](../../../signals/testing/TE-021.md) — added source-specific investigation / remediation guidance plus Supporting Publications

### Four existing signals with Supporting Publications only

- [TE-002](../../../signals/testing/TE-002.md) — publication reference only
- [TE-004](../../../signals/testing/TE-004.md) — publication reference only
- [TE-005](../../../signals/testing/TE-005.md) — publication reference only
- [TE-006](../../../signals/testing/TE-006.md) — publication reference only

All eight new signals and ten modified existing signals attribute the relevant chapters of this book in the repository's `supportingPublications: [{title, link}]` format.

## Deduplication and rejected candidates

**Disposition count for batch 1:** 10 already-cataloged problem classes were routed to existing master signals rather than reintroduced; one candidate was routed to TE-023, which was unmerged at the time and later integrated; six groups of prescriptive choices were rejected as context-dependent non-signals.

- **Existing master catalog, not new:** unnecessary individual-test scope → TE-002; inability to select focused suites → TE-004; lost tests → TE-005; untestable architecture → TE-006; implementation-coupled assertions → TE-011; excessive doubles → TE-012; duplicate scenarios → TE-013; absent negative-path tests → TE-017; interacting test state → TE-020; nonrepresentative fixtures → TE-021.
- **TE-023 cross-PR resolution:** the recurring manual acceptance regression gate already had a canonical TE-023 record on PR #31, so no duplicate was created. After #31 merged into master, the independent review synchronized the branches and added the Meszaros Chapters 2–3 Supporting Publications entry directly to TE-023.
- **Rejected as non-signals:** unconditional TDD mandate, inside-out versus outside-in mandates, automatic preference for behavior or state verification, one-assertion-per-test dogma, mandatory object-oriented patterns, fixed line-count or seconds thresholds. A test smell is evidence to investigate, not proof of bad code.
- **Not separate here:** generic manual acceptance gate (already TE-023); general flakiness retries (TE-019); implementation-coupled tests (TE-011); the same failure reported under multiple related signals.

## Batch 2: Chapters 6–10

### Chapter 6 — Test Automation Strategy (pp. 49–73)

Examined the fit between functional/cross-functional tests and tools, the strategic costs of changing fixture approaches, Fresh versus Shared Fixtures, and control/observation points. Analyzed round-trip and layer-crossing testing, test doubles, test hooks, layered architecture, UI/business logic separation and asynchronous messaging (especially Figs. 6.6–6.12, pp. 66–72). **New:** none. **Existing:** TE-002, TE-004, TE-006, TE-011, TE-012, TE-017, TE-020, TE-028, TE-029, TE-032. The author's tool and architecture preferences were not elevated into categorical prohibitions.

### Chapter 7 — xUnit Basics (pp. 75–83)

Reviewed test methods, suites-of-suites, discovery/enumeration, targeted execution, pass/fail/error diagnosis and four-phase test structure. **New:** none. **Existing:** TE-004, TE-005, TE-009, TE-025, TE-030. The text distinguishes assertion failure from unexpected test error; catching all errors merely to reclassify them was rejected as a required practice.

### Chapter 8 — Transient Fixture Management (pp. 85–94)

Reviewed inline, delegated, implicit and hybrid setup; in-memory fresh fixtures; unnecessary General Fixtures; hidden preconditions and shared creation methods. **New:** none. **Existing:** TE-026 (implicit setup obscures relevant values), TE-031 (repeated fixture construction), TE-032 (unneeded setup overhead). Distinct setup styles are alternatives, not a signal just because a test uses a framework hook.

### Chapter 9 — Persistent Fixture Management (pp. 95–106)

Traced persistent resources through failing assertions, partial setup, teardown errors, database rollback, table truncation and shared fixture lifetime; reviewed identifier collisions, delta assertions and concurrent runners (including Table 9.1 and the sandbox limitation on p. 100). **New:** TE-033 (cleanup skipped or aborted after a failure); TE-034 (destructive cleanup not demonstrably restricted to a sandbox). **Existing:** TE-020 (shared mutable fixture dependence), TE-028 (ambient data/identifier collisions), TE-032 (unnecessary persistent fixture overhead). These new signals require different evidence and remediation from the broad isolation signals.

### Chapter 10 — Result Verification (pp. 107–123)

Reviewed self-checking tests, state versus behavior verification, diagnostic assertion messages, delta assertions, external expected-result files, custom assertions, expected objects, parameterized tests, and conditional verification (pp. 115–122). **New:** TE-035 (nontrivial custom verifier or interpreter lacks negative-case checking); TE-036 (whole-object equality ignores contract-relevant differences). **Existing:** TE-011, TE-012, TE-025, TE-026, TE-027, TE-030, TE-031. Using production equality or behavior verification is not inherently wrong; each new finding requires a demonstrably weakened oracle.

### Actual catalog modifications — batch 2

**Four new signals (all have Supporting Publications):**

- [TE-033](../../../signals/testing/TE-033.md) — failure-unsafe persistent fixture cleanup
- [TE-034](../../../signals/testing/TE-034.md) — destructive cleanup without reliable sandbox isolation
- [TE-035](../../../signals/testing/TE-035.md) — unverified complex assertion/test interpreter
- [TE-036](../../../signals/testing/TE-036.md) — object equality omits behavior under test

**Eleven existing signals substantively enriched (and chapter references updated):**

- [TE-006](../../../signals/testing/TE-006.md)
- [TE-009](../../../signals/testing/TE-009.md)
- [TE-011](../../../signals/testing/TE-011.md)
- [TE-012](../../../signals/testing/TE-012.md)
- [TE-013](../../../signals/testing/TE-013.md)
- [TE-020](../../../signals/testing/TE-020.md)
- [TE-026](../../../signals/testing/TE-026.md)
- [TE-028](../../../signals/testing/TE-028.md)
- [TE-029](../../../signals/testing/TE-029.md)
- [TE-031](../../../signals/testing/TE-031.md)
- [TE-032](../../../signals/testing/TE-032.md)

**Seven existing signals updated with Supporting Publications chapter references only:**

- [TE-002](../../../signals/testing/TE-002.md)
- [TE-004](../../../signals/testing/TE-004.md)
- [TE-005](../../../signals/testing/TE-005.md)
- [TE-017](../../../signals/testing/TE-017.md)
- [TE-025](../../../signals/testing/TE-025.md)
- [TE-027](../../../signals/testing/TE-027.md)
- [TE-030](../../../signals/testing/TE-030.md)

For signals already attributed to this book in batch 1, the existing Supporting Publications entry was extended with accurate chapter references rather than duplicating the same book as a second source.

### Batch 2 semantic deduplication and exclusions

**14 overlapping candidate themes mapped to existing signals** without new records: focused suites (TE-004/009); test discovery (TE-005); difficult-to-isolate UI/asynchronous code (TE-006); incidental interaction verification (TE-011/012); excessive implicit/general fixtures (TE-026/032); shared mutable fixtures and tests that cannot run alone (TE-020); persistent data/ID collisions (TE-028); insufficient failure diagnostics (TE-025); conditional assertions (TE-027); permanent test hooks (TE-029); non-self-checking tests (TE-030); duplicate fixture/verification mechanics (TE-031); equivalent parameterized scenarios (TE-013); and missing meaningful fault cases (TE-017).

**Six practice-only candidates rejected:** mandatory test-first development; mandatory preference for state over behavior verification; one-assertion-per-test as a fixed rule; universal use of fake databases; banning every Shared Fixture; and prescribing a specific xUnit/Fit/tool selection without demonstrated project consequences. None is an actionable code-review signal without additional context and evidence.

**Design distinctions:** TE-033 concerns an unreliable lifecycle even when cleanup targets correctly isolated resources; TE-034 concerns destructive scope even when cleanup executes reliably. TE-035 inspects the correctness of reusable comparison code; TE-036 inspects a specific inadequate object-equality contract. Do not report both for the same underlying oracle defect without independent evidence.

### Batch 2 unresolved issues

- Later detailed reference chapters (15–27) may require revisions to symptoms, aliases, exceptions and overlapping fixture signals.
- TE-023 was initially unmerged on PR #31; this dependency was resolved by the independent review after #31 landed, with an added Chapters 2–3 bibliography entry.
- Review of source-derived prose and metadata is not a substitute for executing candidate checks against representative real repositories.

## Batch 3: Chapters 11–15

### Chapter 11 — Using Test Doubles (pp. 125–151)

Examined indirect inputs/outputs, control and observation points, dummy/stub/spy/mock/fake distinctions, test-double configuration and installation through dependency injection, lookup or test hooks. **New:** [TE-039](../../../signals/testing/TE-039.md), when a _contractually required_ indirect effect is never checked. **Existing enriched:** TE-012 (choose double by purpose), TE-017 (use controlled failure-inducing stubs for consequential failure paths). **Existing attributed:** TE-006, TE-011 and TE-021. Neither state verification nor behavior verification is universally preferred; a required outbound event can be a genuine contract.

### Chapter 12 — Organizing Our Tests (pp. 153–165)

Read right-sizing tests, grouping by class/feature/fixture, suite organization, discoverability, single-test execution, utility-method placement and production/test module separation. **New:** no separate signal from organizational style alone; TE-038's test-dependency boundary is additionally supported by pp. 164–165. **Existing enriched:** TE-002 (Eager Test), TE-005 (stranded tests from disabling/renaming for focused runs). **Existing attributed:** TE-003, TE-004, TE-009, TE-013 and TE-031. No mandatory one-testcase-class-per-production-class or fixture-specific placement rule.

### Chapter 13 — Testing with Databases (pp. 167–174)

Read persistent data, shared fixtures, general database fixtures, layered tests without a DB, in-memory/fake databases, vendor-specific features and transactions, real data-access testing, rollback/truncation and sandboxing (including Figure 13.2, p. 170). **New:** none. **Existing enriched:** [SQLA-025](../../../signals/sql-antipatterns/SQLA-025.md) (real database contract verification, enriched with the xUnit source), TE-020 (parallel-run Test Run War and sandbox ownership). **Existing attributed:** TE-021, TE-028, TE-032, TE-033 and TE-034. The existence of in-memory tests is not itself an issue; the comparison requires a consequential unverified database behavior.

### Chapter 14 — A Roadmap to Effective Test Automation (pp. 175–181)

Read progressive coverage of direct outcomes, important alternate paths, indirect outputs and sustainable test code; distinguished a pedagogical learning roadmap from a repository compliance standard. **New:** none beyond added support for TE-039's indirect-outcome requirement. **Existing attributed:** TE-017 (failure paths), TE-030 (no self-checking oracle), TE-032 (unnecessary slow tests) and TE-035 (verify nontrivial test utility logic). Discarded test-automation maturity levels as ungrounded universal review gates.

### Chapter 15 — Code Smells (pp. 185–222)

Examined all five major smells and their named causes: **Obscure Test** (Eager Test, Mystery Guest, General Fixture, Irrelevant Information, Hard-Coded Test Data and Indirect Testing); **Conditional Test Logic** (including Production Logic in Test, Complex Teardown and Multiple Test Conditions); **Hard-to-Test Code** (coupling, asynchronous design and untestable test code); **Test Code Duplication** (including cut-and-paste); and **Test Logic in Production** (Test Hooks, For Tests Only, Test Dependency in Production and Equality Pollution). **New:** [TE-037](../../../signals/testing/TE-037.md) (expected oracle mirrors SUT), [TE-038](../../../signals/testing/TE-038.md) (production depends on test modules), [TE-040](../../../signals/testing/TE-040.md) (production equality polluted by test needs). **Existing enriched:** TE-006, TE-026, TE-027, TE-029, TE-031 and TE-036; other existing TE-002/025/033/035 received supporting content or attribution. Similar named causes were grouped under the most useful diagnostic signal rather than copied into one signal per label.

### Catalog modifications — batch 3

**Four new signals:**

- [TE-037](../../../signals/testing/TE-037.md) — Test Oracle Reimplements Production Logic
- [TE-038](../../../signals/testing/TE-038.md) — Production Artifact Depends on Test-Only Modules
- [TE-039](../../../signals/testing/TE-039.md) — Required Indirect Effects Are Unverified
- [TE-040](../../../signals/testing/TE-040.md) — Production Equality Semantics Are Distorted for Tests

**Twelve existing signals substantively enriched**, each retaining exactly one book Supporting Publications entry:

- [SQLA-025](../../../signals/sql-antipatterns/SQLA-025.md)
- [TE-002](../../../signals/testing/TE-002.md)
- [TE-005](../../../signals/testing/TE-005.md)
- [TE-006](../../../signals/testing/TE-006.md)
- [TE-012](../../../signals/testing/TE-012.md)
- [TE-017](../../../signals/testing/TE-017.md)
- [TE-020](../../../signals/testing/TE-020.md)
- [TE-026](../../../signals/testing/TE-026.md)
- [TE-027](../../../signals/testing/TE-027.md)
- [TE-029](../../../signals/testing/TE-029.md)
- [TE-031](../../../signals/testing/TE-031.md)
- [TE-036](../../../signals/testing/TE-036.md)

**Thirteen existing signals with Supporting Publications added/extended only:**

- [TE-003](../../../signals/testing/TE-003.md)
- [TE-004](../../../signals/testing/TE-004.md)
- [TE-009](../../../signals/testing/TE-009.md)
- [TE-011](../../../signals/testing/TE-011.md)
- [TE-013](../../../signals/testing/TE-013.md)
- [TE-021](../../../signals/testing/TE-021.md)
- [TE-025](../../../signals/testing/TE-025.md)
- [TE-028](../../../signals/testing/TE-028.md)
- [TE-030](../../../signals/testing/TE-030.md)
- [TE-032](../../../signals/testing/TE-032.md)
- [TE-033](../../../signals/testing/TE-033.md)
- [TE-034](../../../signals/testing/TE-034.md)
- [TE-035](../../../signals/testing/TE-035.md)

**Semantic deduplication:** 25 existing canonical signals were reused/enriched instead of replicating their concerns; principal overlaps include Eager Test→TE-002, test file organization→TE-003, lost test discovery→TE-005, hard-to-test architecture→TE-006, excessive mocking→TE-012, test fixture conflicts→TE-020, Obscure Test→TE-026, conditional verification→TE-027, test logic in production→TE-029, duplication→TE-031, complex teardown→TE-033, test-utility reliability→TE-035 and weak equality assertions→TE-036. Related alternatives are not independently actionable just because Meszaros names them.

**Rejected practice-only candidates (5 groups):** compulsory use of any single test-double type; blanket avoidance of real databases; fixed testcase-class-per-class/feature/fixture organization; a universal one-assertion-per-test rule; and mandatory inlining versus abstraction of all test setup. Their value depends on the test's observable contract and operational constraints, so none was published as an unconditional signal.

**Distinctness and follow-ups:**

- TE-037 (oracle duplicates the SUT algorithm) differs from TE-035 (buggy custom assertion helper) and TE-036 (insufficient equality fields).
- TE-038 (test module imported into production) differs from TE-029 (test-mode behavior embedded in production).
- TE-039 (required side effect missing from verification) differs from TE-011 (overspecifying incidental calls).
- SQLA-025 (database behavior unverified against a compatible engine) absorbs the former database-fake candidate; TE-021 separately concerns input fixture representativeness.
- TE-040 (production equality changed for tests) differs from TE-036 (test assumes unsuitable equality).
- **Cross-PR reconciliation:** TE-023 and TE-024 originally lived on unmerged PR #31; that historical dependency is now resolved. TE-023 received the Meszaros Chapters 2–3 attribution after merging master; TE-024 remains a distinct production-composition signal with no new source-specific attribution required here. **Updated-master deduplication:** once SQLA-025 landed in master, the database-fake candidate was consolidated into it instead of creating a duplicate TE record.
- Chapter 15 supplies a detailed taxonomy of smells; later chapters may revisit specific symptoms, requiring source-aware enrichment or cross-references rather than duplicate entries.

## Batch 4: Chapters 16–20

### Chapter 16 — Behavior Smells (pp. 223–258)

Read all six behavior smells: **Assertion Roulette** (224–227), **Erratic Test** (228–238), **Fragile Test** (239–247), **Frequent Debugging** (248–249), **Manual Intervention** (250–252) and **Slow Tests** (253–258). The source distinguishes causes such as Interacting Tests/Suites, Lonely Test, Resource Leakage/Optimism, Unrepeatable Test, Test Run War, Nondeterministic Test, Interface/Behavior/Data/Context Sensitivity, Fragile Fixture, Overspecified Software and Sensitive Equality.

**New:** [TE-041](../../../signals/testing/TE-041.md), fixed sleeps without reliable async completion; [TE-042](../../../signals/testing/TE-042.md), manually triggered fixture/event despite an unattended test contract; [TE-043](../../../signals/testing/TE-043.md), uncontrolled/random test inputs crossing behavior boundaries without reproducible examples. **Existing enriched:** TE-020, TE-025, TE-026, TE-028, TE-030, TE-032, TE-033, TE-036. Ambiguous assertion diagnostics, shared-fixture coupling, environment sensitivity, unverified outcomes and excessive test runtime were already cataloged. The book's preference for deterministic examples is interpreted with an exception for modern property-based tests with reproducible seeds and meaningful properties.

### Chapter 17 — Project Smells (pp. 259–274)

Read **Buggy Tests** (260–262), **Developers Not Writing Tests** (263–264), **High Test Maintenance Cost** (265–267) and **Production Bugs** (268–274) and their causes: Fragile/Obscure Tests, Hard-to-Test Code, wrong automation strategy, infrequently run tests, Lost Tests, Missing Unit Test, Untested Code/Requirement and Neverfail Test. **New:** none. These are largely project-level symptoms; requiring an independently inspectable code/design cause is essential. **Existing:** TE-004/005 (test discovery and execution selection), TE-006 (testability), TE-026 (obscured tests), TE-030 (neverfail tests), TE-031 (duplicated test mechanics), TE-035 (nontrivial custom verification with buggy logic), TE-017 (material missing failure/requirements cases). The mere observation of bugs or low testing activity is not a new signal without repository-visible engineering evidence.

### Chapter 18 — Test Strategy Patterns (pp. 277–346)

Analyzed all ten strategy patterns: **Recorded Test, Scripted Test, Data-Driven Test, Test Automation Framework; Minimal Fixture, Standard Fixture, Fresh Fixture, Shared Fixture; Back Door Manipulation; Layer Test**. **New:** none. **Existing enriched:** TE-020 (fresh/shared fixtures and state reuse), TE-026 (General Fixture / irrelevant information), TE-028 (resource assumptions), TE-032 (slow tests versus shared state), TE-011/012 (stable layer and interaction contracts), TE-021 (back-door fixture fidelity). Recorded/scripted/data-driven styles are legitimate alternatives; selecting one is not a defect. Page 336 explicitly explains a scenario where the database _is an intentional stable reporting interface_; back-door verification is not categorically disallowed.

### Chapter 19 — xUnit Basics Patterns (pp. 347–406)

Read **Test Method, Four-Phase Test, Assertion Method, Assertion Message, Testcase Class, Test Runner, Testcase Object, Test Suite Object, Test Discovery, Test Enumeration and Test Selection**. **New:** none. **Existing enriched:** TE-025 (actual assertion diagnostics), TE-005 (discovery versus manual enumeration), TE-004/009 (meaningful focused selection), TE-030 (self-checking expected outcomes), TE-036 (test-specific semantic comparison). Test Enumeration remains a legitimate workaround where discovery is unsupported or a specific subset must be curated; a defect requires actual omission or fragile maintenance. Specific test-phase syntax or framework implementation choices are not universal code-quality signals.

### Chapter 20 — Fixture Setup Patterns (pp. 407–460)

Reviewed all nine named setup patterns: **In-line Setup, Delegated Setup, Creation Method, Implicit Setup; Prebuilt Fixture, Lazy Setup, Suite Fixture Setup, Setup Decorator, Chained Tests**. **New:** none. **Existing enriched:** TE-020 (Chained Tests, implicit suite dependencies), TE-026 (hidden General Fixture), TE-031 (reusable creation methods), TE-032 (cost of expensive fixtures), TE-033 (failure-safe setup/teardown), TE-009 (focused execution requiring explicit fixture setup). A suite-level fixture is not automatically wrong: confirm lifecycle, ownership, mutation and focused-run behavior. Chained Tests are a known deliberate workaround but should not be mislabeled as independent tests if they rely on previous state.

### Catalog modifications — batch 4

**Three new signals, all with book-specific Supporting Publications:**

- [TE-041](../../../signals/testing/TE-041.md) — Async Tests Rely on Fixed Delays Instead of Completion Signals
- [TE-042](../../../signals/testing/TE-042.md) — Automated Tests Depend on Human Intervention
- [TE-043](../../../signals/testing/TE-043.md) — Randomized Test Inputs Cannot Be Reproduced or Classified

**Sixteen existing signals substantively enriched:**

- [TE-004](../../../signals/testing/TE-004.md)
- [TE-005](../../../signals/testing/TE-005.md)
- [TE-009](../../../signals/testing/TE-009.md)
- [TE-011](../../../signals/testing/TE-011.md)
- [TE-012](../../../signals/testing/TE-012.md)
- [TE-020](../../../signals/testing/TE-020.md)
- [TE-021](../../../signals/testing/TE-021.md)
- [TE-025](../../../signals/testing/TE-025.md)
- [TE-026](../../../signals/testing/TE-026.md)
- [TE-028](../../../signals/testing/TE-028.md)
- [TE-030](../../../signals/testing/TE-030.md)
- [TE-031](../../../signals/testing/TE-031.md)
- [TE-032](../../../signals/testing/TE-032.md)
- [TE-033](../../../signals/testing/TE-033.md)
- [TE-035](../../../signals/testing/TE-035.md)
- [TE-036](../../../signals/testing/TE-036.md)

**Five existing signals with book chapter references extended only:**

- [TE-002](../../../signals/testing/TE-002.md)
- [TE-003](../../../signals/testing/TE-003.md)
- [TE-006](../../../signals/testing/TE-006.md)
- [TE-017](../../../signals/testing/TE-017.md)
- [TE-027](../../../signals/testing/TE-027.md)

**Deduplicated instead of creating a new record:** Assertion Roulette→TE-025; Erratic Test/Interacting Tests→TE-020/028; Resource Leakage→TE-033; Resource Optimism→TE-028; Fragile Test→TE-011/021/026/036; Frequent Debugging→diagnostic evidence for TE-025/026 rather than a separate code smell; Manual Result Verification/Neverfail Test→TE-030; Slow Test→TE-032; Lost Tests→TE-005; Missing Requirement Test→TE-017; Data-Driven interpreter reliability→TE-035; suite selection→TE-004/009; fixture code duplication→TE-031; chained dependent test methods→TE-020. These names supply aliases, supporting evidence and diagnostic refinements, not automatically different causes or fixes.

**Six rejected prescriptive candidates:** always prohibit Shared Fixture; universally prefer Fresh Fixture; mandate TDD or Scripted Test over Recorded Test; mandate particular Testcase Class organization; prohibit direct database fixture setup; prohibit every Chained Test in an intentionally explicit ordered acceptance workflow. None is an unconditional defect independent of verification contract and infrastructure context.

**New-signal distinctions:**

- TE-041 is a concrete sleep-as-synchronization decision; TE-032 is broad unnecessary execution cost; TE-019 is masking known flakes with retries.
- TE-042 concerns _unattended execution preconditions_, TE-030 concerns _machine-verifiable results_, and the now-integrated TE-023 concerns the separate repeated manual acceptance regression gate.
- TE-043 concerns random input generation and repeatability, rather than TE-028's ambient/external dependencies or TE-021's representative fixture shape. Property-based and fuzz tests are valid when counterexamples can be replayed and properties are independently meaningful.

### Batch 4 evidence boundaries and follow-ups

- Printed pagination is recorded above; pages 235, 246, 251, 256, 336, 399 and 455 were additionally inspected in source render or extracted text for nuanced fixture, manual-intervention, timing and discovery claims.
- The later reference-pattern chapters may add aliases and exceptions. They should enrich rather than duplicate established code-level signals.
- Completed in the independent review: reconciled the now-integrated PR #31 records with this branch and added the appropriate Meszaros citation to TE-023 without duplicating the signal.

## Batch 5: Chapters 21–25

### Chapter 21 — Result Verification Patterns (pp. 461–498)

Reviewed all six patterns: **State Verification, Behavior Verification, Custom Assertion, Delta Assertion, Guard Assertion, Unfinished Test Assertion**. Meszaros distinguishes inspecting state from observing relevant transient collaborator interactions, explains custom assertions and failures, and identifies two important caveats: Delta Assertions are vulnerable to _concurrent_ writers (pp. 485–489), while Guard Assertions should make required preconditions explicit rather than allow a test to succeed without checking its result (pp. 490–493). An Unfinished Test Assertion intentionally fails until its oracle is implemented, but a permanently omitted test is not an adequate published regression check.

**New:** none. **Existing enriched:** TE-011 (state versus behavior); TE-025 (failure diagnostics); TE-027 (guarding a required condition); TE-030 (unfinished tests must not silently pass); TE-020/028 (delta assertions and concurrency); TE-035 (verification of shared assertion helpers); TE-039 (indirect effects); TE-037 (independent test oracle). Additional publication references: TE-036 and TE-040. Do **not** introduce separate signals for use of mocks, state verification, or parameterization without a demonstrable contract weakness.

### Chapter 22 — Fixture Teardown Patterns (pp. 499–520)

Reviewed **Garbage-Collected Teardown, Automated Teardown, In-line Teardown, Implicit Teardown**. Automated teardown registers owned persistent resources as they are created and attempts all cleanup actions, including after one cleanup error (pp. 503–508). Implicit teardown generally runs after failed assertions, but some xUnit implementations do _not_ invoke teardown when setup itself fails (pp. 516–517). Garbage collection is adequate for ordinary eligible objects, not automatically for sockets, files and database records.

**New:** none. **Existing enriched:** TE-033 (partial setup and failure-safe cleanup); TE-034 (destructive scope), TE-020 (separating tests' mutable state). The choice between in-line, implicit and automatic teardown is not a defect by itself; investigate reachable resource leakage or destructive interference.

### Chapter 23 — Test Double Patterns (pp. 521–590)

Reviewed eight patterns: **Test Double, Test Stub, Test Spy, Mock Object, Fake Object, Configurable Test Double, Hard-Coded Test Double, Test-Specific Subclass**. The book distinguishes controlling indirect inputs with Test Stubs (including responder and saboteur variants), observing indirect outputs with spies/mocks, and using a Fake Object as a working substitute. A Test-Specific Subclass can add observation/control points while residing in test code rather than changing production behavior.

**New:** none. **Existing enriched:** TE-012 (purpose and fidelity of doubles); TE-039 (contractual indirect output); TE-021 (representative fake/fixture); TE-029 (production test hooks versus a test-only subclass); TE-011 (call-sequence overspecification). **SQLA-025** remains the canonical database-specific contract signal. Avoid independent signals banning Hard-Coded Test Doubles, mock expectations, spies, Test-Specific Subclasses or any single type of double.

### Chapter 24 — Test Organization Patterns (pp. 591–648)

Reviewed all eight patterns: **Named Test Suite, Test Utility Method, Parameterized Test, Testcase Class per Class, Testcase Class per Feature, Testcase Class per Fixture, Testcase Superclass, Test Helper**. Confirmed that Test Selection and Named Test Suites should make relevant subsets runnable without silently omitting required tests; a Parameterized Test can reduce duplicated mechanics while preserving independently meaningful input/output cases (pp. 607–616). A Testcase Superclass is appropriate only where inherited helpers' dependencies and visibility remain cohesive; otherwise a scoped Test Helper may be clearer.

**New:** none. **Existing enriched:** TE-005 (discovery versus intentionally selected subset), TE-009 (focused named suites), TE-013 (true scenario duplication versus parameterization), TE-026 (data hidden in helpers), TE-031 (reuse without brittle inheritance), TE-025 (case-identifying failure diagnostics), TE-035 (correctness of shared verification). **Existing attributed:** TE-003 and TE-004. Do not enforce one universal test-class organization.

### Chapter 25 — Database Patterns (pp. 649–675)

Reviewed all four patterns: **Database Sandbox, Stored Procedure Test, Table Truncation Teardown, Transaction Rollback Teardown**. A Database Sandbox protects _different test runners_, but does not prevent tests _within_ one run from interfering (pp. 650–653). Stored Procedure Tests verify database-owned behavior directly, not only through application callers (pp. 654–660). Table Truncation Teardown requires that all truncated data is disposable and each concurrent runner has an exclusive sandbox (pp. 661–667).

Crucially, Transaction Rollback Teardown assumes the tested code joins the test-managed transaction and does not independently commit (pp. 668–671). The book illustrates problems with explicit or implicit commits, DDL and stored procedures. **New:** [TE-044](../../../signals/testing/TE-044.md) — **Test Rollback Fails to Enclose Persistent Writes**. **Existing enriched:** TE-020 (run/test isolation); TE-033 (reliable teardown); TE-034 (table-truncation safety); [SQLA-025](../../../signals/sql-antipatterns/SQLA-025.md) (direct executable database contract tests). No generic "never truncate" or "always use rollback" signal was created.

### Actual catalog modifications — batch 5

**One new signal:**

- [TE-044](../../../signals/testing/TE-044.md) — Test Rollback Fails to Enclose Persistent Writes

**Twenty existing signals substantively enriched:**

- [TE-011](../../../signals/testing/TE-011.md)
- [TE-012](../../../signals/testing/TE-012.md)
- [TE-020](../../../signals/testing/TE-020.md)
- [TE-025](../../../signals/testing/TE-025.md)
- [TE-027](../../../signals/testing/TE-027.md)
- [TE-030](../../../signals/testing/TE-030.md)
- [TE-033](../../../signals/testing/TE-033.md)
- [TE-034](../../../signals/testing/TE-034.md)
- [TE-005](../../../signals/testing/TE-005.md)
- [TE-009](../../../signals/testing/TE-009.md)
- [TE-013](../../../signals/testing/TE-013.md)
- [TE-021](../../../signals/testing/TE-021.md)
- [TE-026](../../../signals/testing/TE-026.md)
- [TE-031](../../../signals/testing/TE-031.md)
- [TE-035](../../../signals/testing/TE-035.md)
- [TE-039](../../../signals/testing/TE-039.md)
- [SQLA-025](../../../signals/sql-antipatterns/SQLA-025.md)
- [TE-028](../../../signals/testing/TE-028.md)
- [TE-029](../../../signals/testing/TE-029.md)
- [TE-037](../../../signals/testing/TE-037.md)

**Five existing signals with Supporting Publications updated only:**

- [TE-003](../../../signals/testing/TE-003.md)
- [TE-004](../../../signals/testing/TE-004.md)
- [TE-017](../../../signals/testing/TE-017.md)
- [TE-036](../../../signals/testing/TE-036.md)
- [TE-040](../../../signals/testing/TE-040.md)

All affected signals retain a single canonical `supportingPublications` entry for this book, not multiple duplicate citations. SQLA-025 keeps its distinct SQL Antipatterns citation and receives the source-based Stored Procedure Test criteria.

### Batch 5 deduplication and rejected candidates

**Existing canonical outcomes instead of new IDs:** state/behavior verification and unnecessarily strict call expectations → TE-011; excessive/replaced SUT doubles → TE-012; interaction side effects → TE-039; general fixture isolation and delta assertion limitations → TE-020/028; guard assertion that silently passes → TE-027; unfinished or never-failing checks → TE-030/005; unclear failure or parameter row → TE-025; duplicated test helpers or fixture mechanics → TE-031; unverified custom comparison → TE-035; incompatible equality definition → TE-036/040; teardown errors → TE-033; destructive table cleanup → TE-034; stored procedure/engine-owned contracts → SQLA-025. A single underlying defect must not be reported under multiple related signals.

**Explicitly rejected as unconditional signals:** "always use State Verification"; "ban Mock Object"; "ban Hard-Coded Test Doubles"; "test doubles must be configurable"; "always use Testcase Superclass"; "never use explicit test enumeration"; "always roll back every test transaction"; "always truncate database tables"; "always recreate every fixture"; "one test class per production class." Each choice is context-sensitive and requires a code-level risk before a finding is warranted.

**Distinctness of TE-044:** The problem is an _unverified transaction boundary_ where test rollback does not cover a committed database write. TE-033 instead covers a cleanup mechanism that fails or does not run, even when ownership is correct; TE-034 covers destructive cleanup touching out-of-scope resources; TE-020 covers observed inter-test state coupling. A code reviewer should select the most specific demonstrated root cause.

**Source verification:** Text was extracted from the original 948-page user-provided PDF, with printed page numbers preserved; representative rendered pages (including chapter opening pages 461, 499, 521, 591, 649 and technical pages in chapters 21–25) were inspected. Chapter 25's rollback caveats were read from the source around pp. 668–675, not inferred from generic database guidance.

### Batch 5 handoff (now resolved)

- Chapters 26–27 and Appendixes A–G were analyzed in the final batch above.
- Publication metadata was cross-checked against the official publisher page and the current repository constraints; full repository CI remains unavailable.
- TE-023 and TE-024 were unmerged on PR #31 at this stage; both are now in master, and TE-023 was subsequently attributed to Meszaros in this review branch.

## Final batch: Chapters 26–27 and Appendixes A–G

### Chapter 26 — Design-for-Testability Patterns (pp. 677–712)

**Patterns actually read:** **Dependency Injection** (pp. 678–685), **Dependency Lookup** (pp. 686–694), **Humble Object** (pp. 695–708) and **Test Hook** (pp. 709–712).

**Findings:** Hard-coded dependencies can prevent isolated execution; Dependency Injection or a substitutable registry can expose a test control point, but global Dependency Lookup can leak test-specific dependencies to later or parallel cases. Humble Object extracts meaningful logic from GUI/executable/transaction infrastructure while preserving a thin adapter; it can address either difficult-to-execute code or unobservable effects. A Test Hook is explicitly a **last-resort legacy transition** rather than a universally forbidden construct; inspect compilation flags, release visibility, behavior changes and plans to replace the hook. The Humble Transaction Controller variant directly informs the transaction-ownership diagnosis in TE-044.

**New:** none; all have existing canonical destinations. **Substantively enriched and attributed:**

- [LC-001](../../../signals/legacy-code/LC-001.md) — hard-to-observe external effects / Humble Object
- [LC-002](../../../signals/legacy-code/LC-002.md) — hardwired infrastructure / injection, lookup and Humble Object
- [LC-003](../../../signals/legacy-code/LC-003.md) — build-controlled substitutions / compile-time Test Hooks
- [TE-006](../../../signals/testing/TE-006.md) — general design-for-testability investigation
- [TE-020](../../../signals/testing/TE-020.md) — shared mutable registry isolation
- [TE-029](../../../signals/testing/TE-029.md) — test-only paths shipped in production
- [TE-044](../../../signals/testing/TE-044.md) — Humble Transaction Controller and test-owned rollback
  **Rejected as universal signals:** mandatory constructor injection, wholesale banning of Service Locator, banning all Test Hooks, or always replacing a GUI/transaction entry point with a Humble Object. Their applicability depends on the concrete testability barrier and production wiring risk.

### Chapter 27 — Value Patterns (pp. 713–732)

**Patterns actually read:** **Literal Value** (pp. 714–717), **Derived Value** (pp. 718–722), **Generated Value** (pp. 723–727) and **Dummy Object** (pp. 728–732).

**Findings:** Literal Values can be direct and informative, but _identical values for semantically different attributes_ may allow a field-swap defect to pass (Distinct Value, p. 717). Derived Expectations express business relationships but can reproduce the same rounding/calculation error as the SUT (p. 718); independent reference edge examples prevent this common-mode oracle failure. Generated Values help avoid fixture collisions, but random values crossing meaningful input partitions need failure capture and replay (pp. 723–724). Dummy Objects are appropriate only when the substituted argument is irrelevant; ideally unexpected usage fails loudly (pp. 728–732). One Bad Attribute is a useful focused invalid-input technique, not a requirement to test every irrelevant combination.

**New:** none. **Substantively enriched and attributed:**

- [TE-021](../../../signals/testing/TE-021.md) — discriminating fixture values and field swaps
- [TE-037](../../../signals/testing/TE-037.md) — independent derived expectations
- [TE-043](../../../signals/testing/TE-043.md) — replayable generated/random test data
- [TE-026](../../../signals/testing/TE-026.md) — intent-revealing values versus incidental dummy data
- [TE-017](../../../signals/testing/TE-017.md) — valid baseline plus One Bad Attribute
- [TE-012](../../../signals/testing/TE-012.md) — Dummy Object versus substantive Test Stub/Spy/Fake
- [TE-028](../../../signals/testing/TE-028.md) — unique run-owned persistent IDs
  **Rejected as universal signals:** never use literal values, never derive expectations, never generate identifiers, always use a Dummy Object. Existing signals already cover the actual false-pass and reproducibility risks.

### Appendixes — completed cross-reference and omission review

- **A. Test Refactorings (pp. 735–740):** inspected Extract Testable Component, In-line Resource, Make Resource Unique, Minimize Data, Replace Dependency with Test Double, Setup External Resource. These reinforce LC-001/002, TE-006, TE-020/021, TE-026/028, TE-031/033 and the fixture-ownership diagnostics; no new independent signal.
- **B. xUnit Terminology (pp. 741–746):** checked the role/cross-reference table for Dummy, Stub, Spy, Mock and Fake, preserving the distinctions used by TE-012 and TE-039 rather than inventing terminology-based records.
- **C. xUnit Family Members (pp. 747–752):** historical framework-specific variations and lifecycle behavior; implementation-dependent, no new generalized signal.
- **D. Tools (pp. 753–756):** tool inventory is time-dependent; no technology-version-specific tool recommendation promoted into an Iron Bro signal.
- **E. Goals and Principles (pp. 757–760):** checked aliases and principles against the documented decisions in Chapters 3–5; no new signal.
- **F. Smells, Aliases, and Causes (pp. 761–766):** reconciled, inter alia, Hard-Coded Dependency, Eager Test, Interacting Test, Resource Optimism, Test Run War, Neverfail Test, Equality Pollution, Production Logic in Test and Test Dependency in Production with existing canonical IDs. No duplicate entries added.
- **G. Patterns, Aliases, and Variations (pp. 767–786):** cross-checked names and variants of the detailed patterns. A pattern variant is not automatically an independently actionable smell.

### Final batch catalog changes

- **New signals:** 0.
- **Existing canonical signals substantively enriched with book Supporting Publications:** 14 (seven in Chapter 26 and seven in Chapter 27; no duplicates between these two groups).
- **Existing signals updated with Supporting Publications only:** 0.
- **Additional final editorial consolidation:** TE-026, TE-028, TE-029, TE-031, TE-033 and TE-035 had repetitive multi-batch diagnostics and remedies compressed, preserving substantive checks and exceptions (approximately 12,000 fewer characters across six documents).
- **Unsuitable candidates:** two chapters' technology/architecture prescriptions and cookbook variants rejected because they have no independently verified code-level adverse mechanism.
- **Cross-PR follow-up completed:** after PR #31 merged, TE-023 and TE-024 were inspected as canonical records. The Meszaros Chapters 2–3 bibliography entry was added to TE-023. TE-024 remains an independently actionable production-composition issue; no unsupported xUnit citation was added.

## Final review and integrity checks

**Chapter coverage:** all 27 numbered chapters examined and logged, including Chapters 4, 7, 8, 12, 14, 17–24 and 26–27 where no new independently defensible signal was necessary. All seven appendixes reviewed for alias/terminology/deduplication, not mechanically turned into signal candidates.

**New signal inventory:** TE-025 through TE-044, inclusive (**20** unique IDs), in one book PR. The database-fake candidate was merged into existing SQLA-025 instead of keeping a duplicate new ID.

**Attribution contract:** every new TE-025–TE-044 record has the correct Meszaros publication URL, chapter/page context and one structured book entry. Existing canonical signals enriched from the same source also carry book-specific Supporting Publications. Non-Meszaros sources such as Feathers, Karwin and Google Cloud were preserved when synchronizing `master`.

**Semantic gate:** the four Chapter 26 design patterns and four Chapter 27 value patterns were mapped to LC-/TE- canonical records. Major overlaps are explicitly differentiated: LC-001 versus LC-002 (observability versus execution), LC-003 versus TE-029 (opaque build substitution versus reachable production test logic), TE-021 versus TE-026 (representative data versus test readability), TE-037 versus TE-035 (non-independent oracle versus buggy shared matcher), TE-043 versus TE-028 (generated inputs versus ambient state), and TE-044 versus TE-033/020/034 (transaction ownership versus teardown/cleanup/isolation).

**Metadata/content validation:** new signals have matching IDs/filenames, allowed categories, `source: ai`, literature-derived basis, meaningful Problem/Consequences/Detection/Remediation/Exceptions, explicit legitimate exceptions, and valid Supporting Publications metadata. Updated canonical records retain stable IDs, attribution and other prior publication references. Final post-merge metadata audit inspected **all 36 modified signal documents** (20 new and 16 existing), checking frontmatter IDs, allowed category enum values, structured book citation count/link/title lengths, reporter field and five substantive sections. It uncovered two legacy-category values not present in the current schema: `TE-003` used `context` and `TE-009` used `skills`. These were corrected to supported categories (`testing`/`code-quality`, and `testing`/`ci`/`tooling`, respectively); reinspection confirmed the fixes. No remaining violations were identified by this content-level audit.

**External bibliography verification:** publisher's official InformIT record confirms Gerard Meszaros, first edition, 2007, ISBN 9780131495050, and all 27 chapters plus seven appendixes. Source page references in this log use the actual user-provided PDF's printed page numbers.

**Execution limitation:** the connected repository has no `.github/workflows` entries and this branch has no Actions runs; npm dependencies or a GitHub checkout are unavailable in this execution environment. Document/content metadata were checked directly against the current repository schema and recorded sources, but no full `code:format:check`, TypeScript build, or live example-repository test run is claimed. Reviewers should run relevant repository checks before merging.

## Independent review and post-merge reconciliation — December 2, 2026

The independently requested PR #47 signal-quality pass reviewed **all 36 originally in-scope signals** (20 newly introduced TE-025–TE-044 and 16 existing records) against the current knowledge contract, source guidance and catalog overlaps. **35 original signals required changes; TE-003 initially required no direct editorial change**, but later received additional source reconciliation during the master merge. The final PR scope is **37 signal records** after the source-specific TE-023 cross-PR attribution.

- **Substantive corrections:** condensed repeated Detection/Remediation material across 24 original signals while preserving independently useful procedures; improved evidence gates, negative controls, actual test-runner failure diagnostics, false-positive safeguards and narrowly scoped fixes. TE-003 gained source-specific guidance during reconciliation.
- **Taxonomy and metadata:** removed misleading frontend-only categories from technology-agnostic testing signals TE-002, TE-006, TE-012 and TE-021; removed empty unclassified facet arrays from new signals where present; preserved stable IDs, source attribution and explicit reporter decisions. Corrected Google Cloud's article title and author attribution in TE-020.
- **Semantic boundaries:** distinguished test setup or evaluation state leaks (TE-020) from failure-unsafe cleanup (TE-033), out-of-sandbox deletion (TE-034) and transaction-ownership errors (TE-044); separated false-positive causes for TE-025/027/030/035/036/037/039, and prevented duplicate findings for testability seams LC-001/LC-002/TE-006.
- **Concurrent master changes:** synchronized master after PR #31 merged. Reconciled the seven overlapping TE files, retaining the Clean Code, Clean Coder, Clean Architecture, Feathers and corporate-article citations introduced on master alongside this xUnit review. Added Meszaros Chapters 2–3 to TE-023; did not fabricate a publication link for TE-024.
- **Source verification:** checked Meszaros's original uploaded text in representative sections (including Assertion Roulette, persistent fixture teardown and generated/random test values) and the official InformIT/Pearson author/bibliography records; compared the additional Google Cloud and Joshua Levy original articles. The original text of all non-Meszaros books was not fully available in this review session, so their detailed chapter claims have not all been independently re-verified.
- **Read-only quality gate:** checked every final signal for matching IDs/filenames, five required substantive headings, populated support metadata, permissible category choices and absence of empty unclassified technology facets; no failures in the inspected catalog. Compared the final branch against master: 38 changed Markdown files, consisting of 37 signal records and this analysis; no application code, schemas or database modifications.
- **Execution caveat:** no full checkout, npm formatter, TypeScript build, or GitHub Actions check ran in this environment. This work does not claim green repository CI or empirical detection accuracy in representative projects.

## Open questions / limitations

- The former PR #31 dependency is resolved: master is merged into this review branch, TE-023's Meszaros reference is present, and TE-024 remains distinct.
- No remote CI or full checkout-based build ran for this content-only PR; structural/source checks do not establish empirical signal detection performance in an actual repository.
- Signal evidence remains an investigation prompt, not a claim that a given codebase contains a confirmed defect.

## Next steps

**No numbered chapters or appendixes remain.** PR #47 stays Draft for final user review and repository CI validation; do not merge without approval.

## Completion

27/27 numbered chapters reviewed (**100%**), Appendixes A–G cross-checked. The independent review then reconciled PR #31, revalidated catalog metadata and corrected diagnostic guidance; full checkout-based validation remains unexecuted.
