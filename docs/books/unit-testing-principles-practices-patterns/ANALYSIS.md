# Unit Testing: Principles, Practices, and Patterns — sequential Iron Bro audit

## Source and scope

- **Publication:** Vladimir Khorikov, _Unit Testing: Principles, Practices, and Patterns_ (Manning, 2020), ISBN 9781617296277.
- **Source:** user-provided 305-page publisher PDF, with 11 chapters in four parts. Printed page references below refer to the book's numbered pages, not PDF file positions.
- **Publisher reference:** https://www.manning.com/books/unit-testing
- **Repository baseline:** `master`, not the older default `main`. The original baseline included `TE-001`–`TE-021`; after master synchronization, `TE-022`–`TE-024` are also present. Separate draft [PR #47](https://github.com/KiT-Maverik/iron-bro/pull/47) contains `TE-025`–`TE-044` and was cross-checked; its files have not been copied or merged here.
- **Method:** sequential reading, five chapters per batch; each finding must have repository-visible evidence, distinguish behavioral assertions from implementation detail, and be mapped to an existing signal or a genuinely independent new signal. The book's preference for classical testing is a contextual argument, not a universal ban on mocks or an implementation standard.
- **Bibliography:** each amended signal records this book in canonical YAML `supportingPublications` with a precise chapter and printed-page range. Original book excerpts are not reproduced.

## Complete chapter inventory

| Chapter                                   | Printed pages | Status            | Primary disposition                                                                                         |
| ----------------------------------------- | ------------- | ----------------- | ----------------------------------------------------------------------------------------------------------- |
| 1. The goal of unit testing               | 3–19          | Analyzed, batch 1 | Test-suite value, coverage metrics, critical behavior selection                                             |
| 2. What is a unit test?                   | 20–40         | Analyzed, batch 1 | Test isolation, behavior versus class granularity, mocking trade-offs                                       |
| 3. The anatomy of a unit test             | 41–63         | Analyzed, batch 1 | Cohesive scenarios, setup independence, naming, parameterization                                            |
| 4. The four pillars of a good unit test   | 67–91         | Analyzed, batch 1 | Regression protection, refactoring resistance, speed, maintainability                                       |
| 5. Mocks and test fragility               | 92–118        | Analyzed, batch 1 | Stubs/mocks, externally observable contracts, interaction verification                                      |
| 6. Styles of unit testing                 | 119–150       | Analyzed, batch 2 | Output/state/communication assertions; functional-core trade-offs                                           |
| 7. Refactoring toward valuable unit tests | 151–178       | Analyzed, batch 2 | Humble Object; high-value decisions; business invariants                                                    |
| 8. Why integration testing?               | 185–213       | Analyzed, batch 2 | Real managed dependencies; interfaces, testing scope and layers                                             |
| 9. Mocking best practices                 | 216–227       | Analyzed, batch 2 | System-edge mocks/spies; owned adapters; noncontractual logging                                             |
| 10. Testing the database                  | 229–254       | Analyzed, batch 2 | Versioned schema, atomic writes, ORM-context assertions and data isolation                                  |
| 11. Unit testing anti-patterns            | 259–274       | Analyzed, batch 3 | Private-member tests; independent test oracles; test-only production switches; concrete mocks; ambient time |

## Batch 1 — Chapters 1–5

### Chapter 1 — Value of testing and coverage (pp. 3–19)

- **Existing TE-015 (Coverage Metric Gaming):** add source citation to section 1.3 (pp. 8–15) and distinguish executed lines/branches from independently asserted results; a coverage threshold alone is not evidence of adequacy.
- **Existing TE-007 (Missing Test Coverage Instrumentation):** chapter 1 establishes that metrics are gap indicators, not proof of quality; reference the source without imposing a numerical target.
- **Existing TE-017 (Missing Negative Path Coverage):** chapter 1 (pp. 12–15) demonstrates valid input passing while hidden parser/library error paths remain untested. This is source corroboration only, not a new signal or new diagnostic rule.
- **New TE-045 (Critical Behavior Neglected in Test Selection):** chapters 1 and 4 distinguish valuable tests of domain-critical, complex behavior from cheap tests of trivial getters/boilerplate. Candidate is **not** TE-015: it requires evidence of neglected consequential behavior and misallocated tests, independently of reporting or gaming a coverage statistic.
- **Rejected:** “Every project must have unit tests” as an unqualified repository signal; fixed percentages of coverage as quality requirements; all low-level/trivial tests are bad. These lack the context gate demanded by Iron Bro.

### Chapter 2 — Isolation and unit granularity (pp. 20–40)

- **Existing TE-020 (Missing Test Isolation):** add separate execution interference and independently editable fixture preconditions; section 2.1 (pp. 27–29) explains shared versus private dependencies. Clarify that an in-process collaborator isn't automatically shared across tests.
- **Existing TE-012 (Excessive Mocking):** sections 2.1–2.3 (pp. 21–36) support investigating whether mocks replace significant real domain behavior and hide an unhealthy class graph. Keep the legitimate London-style/specialized isolation use cases.
- **Existing TE-002 (Unnecessary Test Scope):** section 2.3 (pp. 34–35) emphasizes one cohesive behavior rather than exactly one class. Cross-class unit tests can be appropriate.
- **Rejected:** “London/mockist style is always wrong” and “test one class” as universal review rules; they are disputed design approaches with exceptions.

### Chapter 3 — Cohesion, setup and readable tests (pp. 41–63)

- **Existing TE-002:** sections 3.1.2–3.1.3 (pp. 43–45) substantiate separate independent act/assert sequences and contingent branches; allow intentional integration workflows when steps form the very contract.
- **Existing TE-020:** sections 3.3.1–3.3.3 (pp. 50–54) support recognizing hidden shared fixture assumptions; do not confuse high coupling under maintenance with demonstrated nondeterminism during execution.
- **Existing TE-021 (Non-Representative Test Fixtures):** section 3.5 (pp. 58–61) illustrates choosing meaningful positive, negative, and boundary inputs, not maximizing case counts.
- **Existing TE-006 (Insufficient Testability by Design):** section 3.1.4 (pp. 45–47) connects mandatory multi-call business operations with weak encapsulation/invariant protection; no rule that an act block must have exactly one source line.
- **Deferred overlap:** unclear test names and hidden setup are addressed by existing/pending TE-026 on the parallel xUnit branch; branching assertions by TE-027. Do not create a competing signal.
- **Rejected:** exactly one assertion per test, always naming a test `sut`, always using underscores/comments, always parameterizing duplicate-looking scenarios, and “no if statements anywhere in tests” as unconditional catalog rules.

### Chapter 4 — Four pillars and brittle tests (pp. 67–91)

- **Existing TE-011 (Implementation-Coupled Tests):** sections 4.1.2–4.1.4 (pp. 69–76) give strong detection: a behavior-preserving implementation change causes failure because a test inspects source text, internal sub-renderer lists, SQL statements or helper calls.
- **Existing TE-015:** sections 4.4.3 (pp. 82–83) and 1.3 show that numerous easy tests are not necessarily regression protection; distinguish the new risk-prioritization signal TE-045 from metric gaming.
- **Existing TE-004 (Monolithic Test Suite):** sections 4.3–4.5 (pp. 79–90) justify feedback-time investigation without fixed test-pyramid ratios.
- **New TE-045:** protect complex or risk-critical domain rules when a repository invests mainly in low-risk boilerplate tests, provided the deficiency is demonstrated in relevant tests and code.
- **Rejected:** fixed test pyramid shape, banning end-to-end tests, fixed speed or size thresholds, “all CRUD systems need unit tests at the same ratio as enterprise domain models.”

### Chapter 5 — Mocks, stubs, observable contracts (pp. 92–118)

- **Existing TE-011:** sections 5.1–5.3 (pp. 93–114) distinguish verifying externally consequential commands from asserting queries to stubs, intermediate internal orchestration, or noncontractual call counts.
- **Existing TE-012:** sections 5.3–5.4 (pp. 106–116) warn against wholesale replacement of collaborators where behavioral/managed-infrastructure integration is essential. A mock is not automatically wrong just because it is applied to an out-of-process collaborator.
- **Existing TE-006:** sections 5.2 and 5.3 (pp. 99–110) show externally visible APIs that leak implementation details, making legitimate behavior difficult to test.
- **Rejected:** “never mock out-of-process dependencies” and “mock every dependency.” Whether a communication is observable to _another independently deployed system_ and the test objective determine its treatment. A private application database may merit a real integration test but not per-call mock assertions.

## Batch 2 — Chapters 6–10

### Chapter 6 — Styles of unit testing (pp. 119–150)

- **Existing TE-011, TE-012:** output-based, state-based and communication-based tests have different maintenance and refactoring trade-offs. Check _what_ is asserted, not an unconditional preference for one style or the number of mocks (sections 6.1–6.2, pp. 120–127).
- **Existing TE-006, AR-005:** functional-core/mutable-shell separation can move decision logic away from I/O and improve focused testability (sections 6.3–6.4, pp. 128–146). Source-specific caution: eager input gathering, extra data transport and new layers can worsen performance/size, and not every application merits this refactoring (section 6.5, pp. 146–150).
- **Rejected:** pure functions as an architectural requirement; marking state-based tests wrong; banning communication-based tests. The author argues for output-based testing, but the source also discusses important exceptions.

### Chapter 7 — Refactoring toward valuable unit tests (pp. 151–178)

- **Existing TE-045:** four-code-quadrant model distinguishes meaningful domain/algorithm decisions, trivial plumbing, simple controllers and overcomplicated hybrids (sections 7.1 and 7.3, pp. 152–169). Calibrate test allocation to significance and required collaborators, not simplistic line counts.
- **Existing TE-006, AR-005:** Humble Object and domain-model extraction separate testable decisions from infrastructure; where business rules are fragmented across controllers and entities, inspect invariant protection and whether a focused seam would help (sections 7.1–7.2, pp. 155–166).
- **Existing TE-011:** domain events can express consequential business transitions for testing while outer adapters deliver notifications; verify required events and actual externally observable effects, not incidental database call counts (section 7.4, pp. 169–178).
- **Rejected:** automatically converting every conditional controller into a domain event; treating the CanExecute/Execute pattern as required syntax; removing all controller integration tests after extracting domain logic.

### Chapter 8 — Why integration testing? (pp. 185–213)

- **Existing TE-002:** selectively combining actions in a slow integration workflow may amortize expensive setup when the actions form a meaningful state transition (section 8.5.4, pp. 204–205); this does not justify mixing unrelated unit-test assertions.
- **Existing TE-012, SQLA-025:** distinguish application-managed persistence from genuinely external integration effects; test material database outcomes with a compatible engine and replace independent external-service effects at a contractual boundary (section 8.2, pp. 190–193). A shared database visible to other services may have both managed and external-contract aspects.
- **Existing AR-026:** unnecessary abstraction layers make simple flows hard to trace and encourage per-layer mocked integration checks (section 8.5, pp. 200–203). The source's three-layer layout is illustrative, not universal.
- **Existing TE-011:** support/business-required logs may be part of a supported observable contract; diagnostic logs generally need no rigid per-call assertions. Trace which audience owns the message semantics and protect only significant logs (section 8.6, pp. 205–213).
- **Rejected:** a fixed unit-to-integration ratio, all interfaces being unnecessary, and a rule that all logging must be tested. Keep genuine observable API/infrastructure contracts.

### Chapter 9 — Mocking best practices (pp. 216–228)

- **Existing TE-011, TE-012:** verify significant outgoing interactions at an appropriate owned external-system adapter when the concrete payload/protocol is contractual, using mocks or recording spies; avoid coupling tests to incidental internal collaborator order (sections 9.1–9.2, pp. 217–227).
- **Existing TE-012:** use cases can legitimately have multiple outward effects; exact mock count is not a quality criterion. A mock against a third-party SDK can create upgrade coupling; a narrow owned adapter may make an independently testable boundary, but do not add a wrapper without an actual contract need (section 9.2, pp. 225–227).
- **Rejected:** exactly one mock per test; a categorical prohibition on mocks in all unit tests; logging message-format assertions when exact format is not a consumer contract; unconditional interface creation for every vendor call.

### Chapter 10 — Testing the database (pp. 229–254)

- **Existing SQLA-024:** chapter 10.1 (pp. 230–234) independently corroborates that authoritative schema, procedures and fixed application reference data need reviewed, reproducible release artifacts. Schema-as-code and migration-based approaches have different trade-offs; no migration framework is mandatory.
- **New DB-014:** chapter 10.2.1 (pp. 235–242) demonstrates independent commits of related user/company updates breaking an all-or-nothing invariant under partial failure. This is a single-caller _atomicity gap_, distinct from DB-006 concurrency races and AR-030 distributed event consistency.
- **New TE-046:** chapter 10.2.2 (pp. 242–243) explains why sharing one ORM session/identity map across arrange/act/assert can create passing assertions of tracked state instead of durable results; independently scoped verification makes the claimed integration contract meaningful. Distinct from TE-020 cross-test contamination and pending TE-044 rollback ownership.
- **Existing TE-020, TE-021:** chapter 10.3 (pp. 243–246) supports isolation of database fixtures and preservation of canonical reference rows. Cleanup guidance must never authorize uncontrolled destructive resets against shared/non-test databases; per-test databases and scoped rollback are valid alternatives if they preserve the tested transaction semantics.
- **Existing SQLA-025:** section 10.3.3 (p. 246) demonstrates that a different in-memory DBMS can diverge from production constraints/queries. This is an existing _compatible-engine contract gap_, not an independent “in-memory database is always bad” signal.
- **Existing TE-045:** section 10.5 (pp. 252–254) illustrates test-value trade-offs between writes, reads and repositories. Correct for present-day context: complex or privacy/security-critical reads may merit tests, and repository contract tests are justified when they protect distinct database behavior.
- **Rejected:** creating duplicate schema-versioning or DB-compatibility signals; mandating a specific DBMS product, cleanup algorithm, three SQL transactions for every test, universal repository-test deletion, or treating read paths as intrinsically unimportant.

### Batch 2 result and overlap safeguards

- **2 new independent signals:** [DB-014](../../../signals/database/DB-014.md) (multi-write atomicity) and [TE-046](../../../signals/testing/TE-046.md) (test assertions reading the same ORM cache).
- **11 existing records substantively enriched:** [AR-005](../../../signals/architecture/AR-005.md), [AR-026](../../../signals/architecture/AR-026.md), [SQLA-024](../../../signals/sql-antipatterns/SQLA-024.md), [SQLA-025](../../../signals/sql-antipatterns/SQLA-025.md), [TE-002](../../../signals/testing/TE-002.md), [TE-006](../../../signals/testing/TE-006.md), [TE-011](../../../signals/testing/TE-011.md), [TE-012](../../../signals/testing/TE-012.md), [TE-020](../../../signals/testing/TE-020.md), [TE-021](../../../signals/testing/TE-021.md), [TE-045](../../../signals/testing/TE-045.md).
- **0 attribution-only updates:** each updated existing record gained independent practical guidance as well as a chapter-specific Supporting Publications entry.
- **9 rejected / deduplicated candidate families:** duplicate schema history (SQLA-024); incompatible in-memory database tests (SQLA-025); over-prescribed functional architecture; strict test pyramids; one-mock/zero-mock rules; needless extra interfaces; absolute no-logging-tests rule; ban on multi-step integrations; automatic prohibition on repository/read tests.
- **Cross-PR guards:** pending xUnit branch includes TE-032 (slow focused tests), TE-033/034 (cleanup safety), TE-039 (missing indirect effects) and TE-044 (rollback scope). Do not copy those records here; if merged, add this book's relevant citations to their canonical locations. This batch changes neither sibling branch nor stable legacy IDs.
- **Validation limitation:** source-based editorial mapping and GitHub content-structure checks do not constitute successful workspace npm/CI execution. No CI pass is claimed.

## Batch 3 — Chapter 11: Unit testing anti-patterns (printed pp. 259–274; PDF pp. 281–296)

This final chapter was checked against the supplied PDF itself, including table 11.1 (printed p. 262), the order/pricing extraction (listing 11.2, p. 261), the private ORM constructor exception (pp. 262–263), the expected-results examples (listings 11.5–11.7, pp. 265–266), the test-environment logger switch (listings 11.8–11.10, pp. 266–268), partial class mock versus gateway separation (listings 11.11–11.15, pp. 268–271), and the static time-provider example (listings 11.16–11.17, pp. 271–273).

### §11.1 — Unit testing private methods (pp. 260–263)

- **Enriched TE-011, TE-006, AR-017:** private helper invocation for its own sake couples tests to implementation. When important calculation logic is buried in a private helper behind a thin description/rendering API, test public observable outcomes and investigate a meaningful extraction only if focused testing otherwise becomes difficult.
- **Source-only AR-005:** the mixed responsibility example in §11.5 corroborates a known decomposition problem; its existing guidance is sufficient.
- **Exception grounded in the source:** a private ORM/factory constructor may itself implement an externally meaningful reconstruction contract. A validated public factory/constructor or a controlled testing seam may be legitimate. Do **not** emit blanket “private = never testable” findings.

### §11.2 — Exposing private state (pp. 263–264)

- **Enriched AR-017, TE-011:** changing an internal status field to public only to assert promotion leaks representation; prefer the business discount/behavior actually consumed by callers. Assess package/export/access boundaries and supported APIs, not `public` syntax alone.

### §11.3 — Leaking domain knowledge to tests (pp. 264–266)

- **No new signal:** the source's copied `value1 + value2` expected-value logic is precisely an existing test-oracle failure mechanism. **CC-059** on synchronized `master` covers it, while **TE-037** in separate [PR #47](https://github.com/KiT-Maverik/iron-bro/pull/47) presents the same mechanism and requires cross-PR deduplication before it merges. The source is attributed to the canonical `CC-059` during synchronization with newer `master`; no overlapping signal is recreated.
- The author recommends independent, precomputed examples, with explicit known outputs. This is **not** a prohibition on all arithmetic in tests, metamorphic relations or independently derived test oracles.

### §11.4 — Code pollution (pp. 266–268)

- **No new signal:** the shipped test-only logger branch is already the central mechanism of pending **TE-029** from `content/xunit-test-patterns`. **AR-017** covers the narrower issue of test-induced public interface expansion, not the whole branch-bypass mechanism. On xUnit integration, cite this chapter in the canonical TE-029; don't import a duplicate record here.
- The proposed interface/fake example is a useful dependency boundary **when it removes a real test-only control path**, not grounds for demanding an extra interface for every logger or tool.

### §11.5 — Mocking concrete classes (pp. 268–271)

- **Enriched TE-012, TE-006; source-only AR-005:** a test that partially mocks a statistics calculator to replace one virtual I/O method can reveal the mixing of external data gathering and domain calculations. Extracting a gateway may let tests use a real calculator while substituting the external service.
- **Exceptions:** framework-encouraged partial fakes, documented virtual extension points and transitional legacy seams are not defects on their own. An abstract interface is not automatically superior.

### §11.6 — Working with time (pp. 271–273)

- **Enriched TE-020:** a mutable static time provider can leak across parallel tests and make outcomes dependent on execution order; prefer appropriately scoped explicit clocks/value inputs where warranted.
- **No new signal:** broader environmental nondeterminism is already covered by pending xUnit **TE-028**. A shared mutable clock is distinct from a deliberately deterministic per-test clock; do not report both for the same root cause.

### Batch 3 outcome

- **0 new signals.** All six topical failure families already have canonical or pending coverage.
- **5 existing signals substantively enriched:** `AR-017`, `TE-006`, `TE-011`, `TE-012`, `TE-020`.
- **1 existing signal publication-only:** `AR-005`.
- **1 additional publication-only update applied during master integration:** `CC-059` on newer `master`, which corroborates the independent test-oracle problem of §11.3.
- **Two pending PR #47 source-attribution cases:** `TE-029` test-only production branches (§11.4) and `TE-028` uncontrolled ambient time (§11.6). **One cross-PR duplication risk:** `TE-037` test oracle shares the same root mechanism as now-attributed canonical `CC-059` (§11.3); consolidate or justify a materially distinct scope before merging PR #47. Do not copy or renumber its records in this PR.
- **Rejected duplicate groups:** private-member testing (TE-011), private-state exposure (AR-017), copied calculation oracle (CC-059/TE-037), test-mode switch (TE-029), partial concrete mock/mixed responsibilities (TE-012/TE-006), static mutable clock (TE-020/TE-028). Also rejected categorical bans on reflection, private-ctor tests, concrete mocks, all use of implicit time, all test-only interfaces and all dynamically computed expectations.

## Cross-catalog semantic guards

- **CC-023** already covers a specific high-risk behavior without effective regression protection. **TE-045** is justified only when that gap coexists with an independently demonstrated, avoidable **maintenance or feedback burden from disproportionate low-value tests**; otherwise report CC-023 alone. **TE-015** concerns _misleading quality inference from weak tests/coverage_. Do not report multiple catalog entries for the same assurance gap.
- **TE-002** concerns unnecessarily broad _test scope_; **TE-006** concerns production design preventing narrower meaningful testing; **TE-011** concerns _unstable assertion targets_. Diagnose the primary cause.
- **TE-020** concerns shared mutable dependencies affecting _execution isolation_ across tests. A shared setup helper that merely causes maintenance coupling when changed is not test-order interference and does not establish TE-020; an immutable shared fixture is not a bug.
- Pending xUnit branch: **TE-026** (Obscured Test Intent), **TE-027** (Conditional Assertions That Can Be Bypassed), **TE-032** (Disproportionately Slow Focused Tests), **TE-039** (Required Indirect Effects Are Unverified); any later merge must reconcile source attribution rather than adding overlapping files.

## Final source and integration audit (2026-12-02)

- **Source coverage:** All 11 numbered chapters inspected; chapter 11 independently reopened in the supplied 305-page PDF. All §§11.1–11.7 and summary, the observable-behavior table (11.1), code listings 11.1–11.17 and specific exceptions were checked. Earlier batches document their source decisions and printed page locators.
- **Master synchronization:** The PR originally branched from `master` SHA `ace74cb744e0f16e24ac0f16bbc96e7489ca7764` and was subsequently reconciled with `master` SHA `d227656b8490e673370b8c837bf4ef56d3a36b90`. Existing signal documents retain the _newer master bodies_, supplemented by the book's source citations and diagnostic paragraphs. Thus later changes from other publications are not silently reverted. The final PR merge commit keeps both histories as parents; it does **not** merge the PR into `master`.
- **Cumulative unique changes:** Three new signals (`DB-014`, `TE-045`, `TE-046`); 14 pre-existing signals substantively enriched (`AR-005`, `AR-017`, `AR-026`, `SQLA-024`, `SQLA-025`, `TE-002`, `TE-004`, `TE-006`, `TE-007`, `TE-011`, `TE-012`, `TE-015`, `TE-020`, `TE-021`); two pre-existing citation-only (`TE-017`, `CC-059`).
- **Cross-PR constraints:** [PR #47](https://github.com/KiT-Maverik/iron-bro/pull/47) owns `TE-028`, `TE-029`, `TE-037` and related xUnit material. This PR must not import competing versions. Upon PR #47 review, add relevant Khorikov support to `TE-029` (§11.4) and `TE-028` (§11.6), while **reconciling `TE-037` against existing `CC-059`** before publication; duplicating their shared oracle defect as two findings would violate the knowledge contract. `CC-059` here carries the original book reference for §11.3.
- **Verified gates:** All 19 changed signal records passed read-back checks for stable path/ID, declared catalog categories, required sections, nonempty paired publication metadata, and the Khorikov publisher reference. The three new records include `source: ai`, `basis: literature-derived`, and `reporter: null`. All original nonblank lines of 16 changed pre-existing master records were verified to remain in order after synchronization, preserving concurrent publications. PR #57's GitHub REST metadata reported `mergeable: true` and `mergeable_state: clean` at HEAD `6067b87032a1640682c8f05ba6c8d2568d5e0e38`.
- **Unavailable executable gates:** A direct checkout was attempted but container DNS could not resolve `github.com`; no `npm` formatter/type/schema command could be executed here. GitHub Actions returned **zero** runs for that HEAD, and commit-status endpoint returned no check statuses. These checks are **unverified**, not passed. Keep the PR as Draft until executable checks are available.

## Independent review corrections (2026-12-02)

- **TE-045 versus CC-023:** narrowed TE-045 to require both an evidenced high-risk assurance gap and an independent, avoidable cost from low-value tests. Without that additional mechanism, the canonical CC-023 is the appropriate finding. Changed summary, detection threshold, catalog boundary and remediation accordingly; retained TE-045 because the two conditions can require independent corrective work when actually evidenced.
- **TE-020 source interpretation:** kept Khorikov's shared-mutable-dependency / test execution-isolation concern, but removed the mistaken classification of a shared setup-helper maintenance burden as an execution-order bug. Obscured setup assumptions require their own evidence and should not be reported as TE-020 without shared-state interference.
- **TE-046 persistence verification:** clarified that an independently instantiated ORM context is not sufficient evidence of durable state if it still shares a test-owned uncommitted ambient transaction. For a durability assertion, verify the actual commit boundary and re-read outside that transaction; tests intentionally checking pre-commit state remain valid.
- **Source cross-check:** reviewed the supplied book's printed Ch. 7 pp. 153–155 (code quadrants), Ch. 10 pp. 237–247 (atomic writes, ORM-context test phases, fixture lifecycle) and Ch. 11 pp. 260–274 (private API tests, independent oracles, concrete mocks and clocks). These checks corroborate the applied corrections; other chapter locators remain as originally inventoried, not independently re-verified in this pass.
- **Validation caveat:** these editorial updates do not constitute npm/Prettier/TypeScript/ingestion validation; executable gates remain open.

## Status and next steps

- Batch 1 (complete): Chapters 1–5 — 1 new (TE-045), 9 existing enriched, 1 citation-only (TE-017).
- Batch 2 (complete): Chapters 6–10 — 2 new (DB-014, TE-046), 11 enriched (including TE-045 from batch 1), 0 citation-only.
- Batch 3 (complete): Chapter 11 — 0 new, 5 existing enriched, 2 source-only within this batch (AR-005 was substantively enriched in batch 2; CC-059 is citation-only for the PR).
- **Final totals (distinct signal files): 3 new, 14 pre-existing substantially enriched, 2 pre-existing citation-only; 19 changed signals + this analysis document.** The full 11-chapter reading and source mapping are complete. **Open:** executable validation and cross-PR #47 reconciliation; PR #57 remains Draft, not merged.

## Final integration with current master (2026-12-02)

- Reconciled 11 overlapping documents against the current master, preserving the upstream versions and adding the Khorikov publication entries and diagnostics from PR #57. The xUnit catalog from PR #47 is now present on master. The previously documented TE-037/CC-059 overlap is therefore an existing cross-catalog follow-up; it was not silently removed during conflict resolution. Executable CI checks remain unverified.
