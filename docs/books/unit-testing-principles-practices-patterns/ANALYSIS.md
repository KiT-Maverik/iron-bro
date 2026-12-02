# Unit Testing: Principles, Practices, and Patterns — sequential Iron Bro audit

## Source and scope

- **Publication:** Vladimir Khorikov, *Unit Testing: Principles, Practices, and Patterns* (Manning, 2020), ISBN 9781617296277.
- **Source:** user-provided 305-page publisher PDF, with 11 chapters in four parts. Printed page references below refer to the book's numbered pages, not PDF file positions.
- **Publisher reference:** https://www.manning.com/books/unit-testing
- **Repository baseline:** `master`, not the older default `main`. Existing canonical `TE-001`–`TE-021` reviewed; the `content/xunit-test-patterns` branch separately contains `TE-025`–`TE-044` and was checked for semantic overlap. No claim that other concurrent branches are merged.
- **Method:** sequential reading, five chapters per batch; each finding must have repository-visible evidence, distinguish behavioral assertions from implementation detail, and be mapped to an existing signal or a genuinely independent new signal. The book's preference for classical testing is a contextual argument, not a universal ban on mocks or an implementation standard.
- **Bibliography:** each amended signal records this book in canonical YAML `supportingPublications` with a precise chapter and printed-page range. Original book excerpts are not reproduced.

## Complete chapter inventory

| Chapter | Printed pages | Status | Primary disposition |
| --- | --- | --- | --- |
| 1. The goal of unit testing | 3–19 | Analyzed, batch 1 | Test-suite value, coverage metrics, critical behavior selection |
| 2. What is a unit test? | 20–40 | Analyzed, batch 1 | Test isolation, behavior versus class granularity, mocking trade-offs |
| 3. The anatomy of a unit test | 41–63 | Analyzed, batch 1 | Cohesive scenarios, setup independence, naming, parameterization |
| 4. The four pillars of a good unit test | 67–91 | Analyzed, batch 1 | Regression protection, refactoring resistance, speed, maintainability |
| 5. Mocks and test fragility | 92–118 | Analyzed, batch 1 | Stubs/mocks, externally observable contracts, interaction verification |
| 6. Styles of unit testing | 119–150 | Pending, batch 2 | — |
| 7. Refactoring toward valuable unit tests | 151–178 | Pending, batch 2 | — |
| 8. Why integration testing? | 185–213 | Pending, batch 2 | — |
| 9. Mocking best practices | 216–227 | Pending, batch 2 | — |
| 10. Testing the database | 229–254 | Pending, batch 2 | — |
| 11. Unit testing anti-patterns | 259–273 | Pending, batch 3 | — |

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
- **Rejected:** “never mock out-of-process dependencies” and “mock every dependency.” Whether a communication is observable to *another independently deployed system* and the test objective determine its treatment. A private application database may merit a real integration test but not per-call mock assertions.

## Cross-catalog semantic guards

- **TE-015** concerns *misleading quality inference from weak tests/coverage*; **TE-045** concerns *misallocation of test protection away from consequential code*, even with no coverage score at all. Do not report both for one untested behavior unless they independently explain different actionable failures.
- **TE-002** concerns unnecessarily broad *test scope*; **TE-006** concerns production design preventing narrower meaningful testing; **TE-011** concerns *unstable assertion targets*. Diagnose the primary cause.
- **TE-020** concerns shared dependencies affecting test behavior or maintenance; an immutable shared fixture is not a bug.
- Pending xUnit branch: **TE-026** (Obscured Test Intent), **TE-027** (Conditional Assertions That Can Be Bypassed), **TE-032** (Disproportionately Slow Focused Tests), **TE-039** (Required Indirect Effects Are Unverified); any later merge must reconcile source attribution rather than adding overlapping files.

## Status and next steps

- Batch 1: chapters 1–5 of 11 reviewed; **1 newly created signal** (TE-045), **9 existing signals substantively enriched** (TE-002, TE-004, TE-006, TE-007, TE-011, TE-012, TE-015, TE-020, TE-021), and **1 existing signal receiving publication attribution only** (TE-017); further chapters are not yet claimed.
- Batch 2: read chapters 6–10 and amend the same branch/PR.
- Batch 3: chapter 11 followed by full-catalog overlap review, source-reference checks, metadata validation and a final PR review.
- **Limitations:** editorial source audit and structural review are not a substitute for running the repository's formatter/schema ingestion/CI in an executable checkout; no CI success is asserted here.
