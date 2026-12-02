# xUnit Test Patterns — Iron Bro signal extraction and coverage

## Bibliography and scope
- **Book:** Gerard Meszaros, *xUnit Test Patterns: Refactoring Test Code*, 1st ed., Addison-Wesley Professional / Pearson Education, 2007.
- **ISBN:** 978-0-13-149505-0.
- **Canonical publication link:** https://www.informit.com/store/xunit-test-patterns-refactoring-test-code-9780131495050
- **Source analyzed:** user-provided 948-page PDF (printed pagination is used below).
- **Base catalog:** `master`; other active signal PR branches consulted for semantic collisions, especially #31.
- **Batch size:** 5 consecutive numbered chapters; one draft PR for the full book.

This is a review-signal extraction log, not a claim that every named testing pattern should be inverted into a prohibition. The source is authoritative for what Meszaros describes, but recommendations are treated as contextual, not universal mandates.

## Table of contents and progress

Front matter: Visual Summary of the Pattern Language; Foreword; Preface; Acknowledgments; Introduction; Refactoring a Test.

### Part I — The Narratives

| Chapter | Title | Status |
| --- | --- | --- |
| 1 | A Brief Tour | Analyzed — batch 1 |
| 2 | Test Smells | Analyzed — batch 1 |
| 3 | Goals of Test Automation | Analyzed — batch 1 |
| 4 | Philosophy of Test Automation | Analyzed — batch 1 |
| 5 | Principles of Test Automation | Analyzed — batch 1 |
| 6 | Test Automation Strategy | Pending |
| 7 | xUnit Basics | Pending |
| 8 | Transient Fixture Management | Pending |
| 9 | Persistent Fixture Management | Pending |
| 10 | Result Verification | Pending |
| 11 | Using Test Doubles | Pending |
| 12 | Organizing Our Tests | Pending |
| 13 | Testing with Databases | Pending |
| 14 | A Roadmap to Effective Test Automation | Pending |

### Part II — The Test Smells

| Chapter | Title | Status |
| --- | --- | --- |
| 15 | Code Smells | Pending |
| 16 | Behavior Smells | Pending |
| 17 | Project Smells | Pending |

### Part III — The Patterns

| Chapter | Title | Status |
| --- | --- | --- |
| 18 | Test Strategy Patterns | Pending |
| 19 | xUnit Basics Patterns | Pending |
| 20 | Fixture Setup Patterns | Pending |
| 21 | Result Verification Patterns | Pending |
| 22 | Fixture Teardown Patterns | Pending |
| 23 | Test Double Patterns | Pending |
| 24 | Test Organization Patterns | Pending |
| 25 | Database Patterns | Pending |
| 26 | Design-for-Testability Patterns | Pending |
| 27 | Value Patterns | Pending |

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

**Disposition count for batch 1:** 10 already-cataloged problem classes were routed to existing master signals rather than reintroduced; one candidate was deferred to existing unmerged TE-023; six groups of prescriptive choices were rejected as context-dependent non-signals.

- **Existing master catalog, not new:** unnecessary individual-test scope → TE-002; inability to select focused suites → TE-004; lost tests → TE-005; untestable architecture → TE-006; implementation-coupled assertions → TE-011; excessive doubles → TE-012; duplicate scenarios → TE-013; absent negative-path tests → TE-017; interacting test state → TE-020; nonrepresentative fixtures → TE-021.
- **Existing unmerged PR #31:** recurring acceptance regression reliant on a broad manual gate → TE-023. No duplicate was created in this PR. **Follow-up attribution needed:** once PR #31 is integrated, add the Meszaros Chapter 2/3 citation to that canonical signal; editing #31 here would violate the one-branch-per-book workflow and importing its unmerged file could create conflicting PR content.
- **Rejected as non-signals:** unconditional TDD mandate, inside-out versus outside-in mandates, automatic preference for behavior or state verification, one-assertion-per-test dogma, mandatory object-oriented patterns, fixed line-count or seconds thresholds. A test smell is evidence to investigate, not proof of bad code.
- **Not separate here:** generic manual acceptance gate (already TE-023); general flakiness retries (TE-019); implementation-coupled tests (TE-011); the same failure reported under multiple related signals.

## Open questions / limitations
- Only Chapters 1–5 have been analyzed in this batch; detailed Chapters 6–27 may justify stronger remediation distinctions, additional signals or merge/reword decisions.
- Publication reference to pending TE-023 is tracked as a cross-PR dependency rather than falsely claiming a direct edit.
- Each new signal was reviewed for repository-detectable evidence and contextual exceptions; runtime exercise against example repositories remains future work.

## Next batch
**Chapters 6–10**: Test Automation Strategy; xUnit Basics; Transient Fixture Management; Persistent Fixture Management; Result Verification.

## Completion
5/27 numbered chapters reviewed (**18.5%**). Draft PR must remain unmerged and in draft state until all 27 chapters and final consistency/attribution review are complete.
