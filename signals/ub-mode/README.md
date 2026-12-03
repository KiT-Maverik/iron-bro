# Robert C. Martin's `ub-mode` — source-to-signal audit

**Primary source:** Robert C. Martin, [`ub-mode/SKILL.md` at pinned commit `3da62bf3fcfd2034de41f30d920d2739e566171f`](https://github.com/unclebob/ub-mode/blob/3da62bf3fcfd2034de41f30d920d2739e566171f/SKILL.md). [Original repository](https://github.com/unclebob/ub-mode).

This is a section-by-section assessment of the **author's instructions to a coding agent**, not a copy of or a replacement for the skill. A recommendation to follow a _process_ does not automatically establish a detectable _code defect_. For each credible overlap we add `supportingPublications` to the **existing signal**, preserving its stable ID and original attribution. For novel, independently actionable risk we create a new signal with a concrete detection condition, remediation and exceptions.

**Branching:** This [child PR #40](https://github.com/KiT-Maverik/iron-bro/pull/40) targets [Clean Code PR #31](https://github.com/KiT-Maverik/iron-bro/pull/31). With the owner's permission, we add citations directly to the relevant sibling PR branches; we do not copy their files into #40 or create duplicate signals.

## First Make It Work

| Source section                                          | Catalog decision                                                   | Basis                                                                                                                                                                    |
| ------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Laziness Protocol                                       | **AR-015** (cite in #40); AR-013 related                           | “One decision lives in one place” corroborates independently maintained sources of truth; the smallest-edit rule is not a blanket defect detector                        |
| Foundational Thinking                                   | **CC-016** (cite in #38); CC-017 related                           | A concurrent writer makes shared mutable state an actual design concern; data-shape-first is general process advice                                                      |
| TDD                                                     | **CC-023** (cite in #37), **TE-008** (cite in #40); CC-037 related | Require meaningful tests and verified feedback where an actual contract is at risk; do not flag an implementation merely because tests were not written first            |
| Redesign From First Principles                          | AR-009, AR-013 existing                                            | Only an evidenced speculative abstraction or compensating workaround is reportable; redesign order is not intrinsically a code smell                                     |
| Attack the Premise                                      | TE-019, AR-013 existing                                            | When several patches conceal one underlying failure, investigate that failure; “count actors” alone is a debugging procedure, not a signal                               |
| Subtract Before You Add                                 | **AR-013** (cite in #40); AR-016 related                           | Redundant defenses that conceal invalid invariants are actionable; removing code is not automatically safer                                                              |
| Outcome-Oriented Execution                              | No independent signal                                              | A checked outcome is an agent execution practice, not an intrinsic software defect                                                                                       |
| Build the Lever                                         | **TL-006** (cite in #40)                                           | Repeated mechanical file authoring can be replaced by justified, deterministic generation after validating one representative output                                     |
| Architecture / Model the Domain                         | **CC-017** (cite in #40), **AR-006 and CC-022** (cite in #39)      | Represent consequential illegal states structurally and use consistent, meaningful domain vocabulary; do not mandate a glossary or algebraic data types for every module |
| Architecture / Boundary Discipline                      | **AR-005** (cite in #38)                                           | Business logic entangled with adapter/transport work is a cohesion concern; parsing at a verified trust boundary is not an unconditional one-validation-only rule        |
| Architecture / Type System Discipline                   | **TY-001 and CC-017** (cite in #40); TY-004 related                | Unsafe type suppression and convention-only invariants can hide concrete invalid states; some casts at checked interoperability boundaries are legitimate                |
| Architecture / Make Operations Idempotent               | **New UB-001**, **CC-029** enriched in #40                         | Duplicate-effect replay even after successful completion has independent detection from partially failed multi-step operations                                           |
| Architecture / Separate Before Serializing Shared State | **CC-016** (cite in #38); CC-042 related but not directly cited    | Prefer reducing unnecessary shared mutable state; the skill does not explicitly address oversized critical-section scope                                                 |

## Then Make It Right

| Source section                      | Catalog decision                                       | Basis                                                                                                                                                    |
| ----------------------------------- | ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fix Root Causes                     | **TE-019 and AR-013** (cite in #40)                    | Repeated flaky-test retries or fallback guards can mask a confirmed underlying failure; safe resilience is a valid exception                             |
| Sequence work into verifiable units | **CC-037** (cite in #37); TE-008 related               | A consequential refactor lacking a credible behavior baseline and checks is risky; small increments are a technique, not an inflexible requirement       |
| Test Behavior, Not Implementation   | **TE-011** enriched/cited in #40; CC-023 related       | Tests must protect their stated observable contract; internal-call assertions remain valid when interactions are contractual                             |
| Crapper                             | **RG-CS-001** (cite in #30); CC-023 and TE-007 related | Complexity and inadequate tests are useful investigation cues, but `CRAP < 10` is a tool recommendation, not a universal defect threshold                |
| Dryer                               | **RG-CS-014** (cite in #30); AR-015 related            | Similarity `>= 0.8` can help discover semantically duplicated decisions; structural similarity alone is not proof of an issue                            |
| Mutator                             | **CC-056** (cite in #39); CC-023, TE-015 related       | A surviving, non-equivalent, consequential mutation can expose weak assertions; a missing mutation tool or arbitrary score is not automatically a defect |
| Refactoring                         | **CC-037** (cite in #37)                               | Protect observable behavior before/after an actual structural change; do not require extra tests for proven mechanical renames                           |

## Practice

| Source section           | Catalog decision                         | Basis                                                                                                                                                      |
| ------------------------ | ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Keep a Log               | **GH-004** (cite in #40)                 | Preserve material decisions and verification evidence in durable task history, not a transcript of every trivial action                                    |
| Guard the Context Window | **CX-002** (cite in #40)                 | Loading task-irrelevant instructions unconditionally consumes agent context; necessary global contracts remain appropriate                                 |
| Worktree Cleanup         | No independent code signal               | Safe cleanup and handling of uncommitted work are operational discipline, not evidence that project code is defective                                      |
| Commit and Push          | **GH-004** (cite in #40); GH-006 related | Record why, what and the verification of meaningful changes; commit frequency and pushing to a mainline are workflow-dependent, not universal requirements |

## Authored changes and integration

- **New in PR #40:** `UB-001` — replayed logical operation repeats prohibited effects.
- **Existing records cited/enriched in PR #40:** `AR-013`, `AR-015`, `CC-017`, `CC-029`, `CX-002`, `GH-004`, `TE-008`, `TE-011`, `TE-019`, `TL-006`, `TY-001`.
- **Reviewed but not cited from ub-mode:** `CC-042`. The skill discusses avoiding shared state and enforcing single ownership, but does not directly support diagnosing an unnecessarily broad critical section; its existing _Clean Code_, Chapter 13, citation remains.
- **Source-only publication updates in PR #37:** `CC-023`, `CC-037`.
- **Source-only publication updates in PR #38:** `AR-005`, `CC-016`.
- **Source-only publication updates in PR #39:** `AR-006`, `CC-022`, `CC-056`.
- **Source-only publication updates in PR #30:** `RG-CS-001`, `RG-CS-014`.

**Deduplication/integration:** PRs #37/#38/#39 have some independent edits to the same base signals (notably `CC-016`, `CC-037`, `AR-005`). When integrating stacked changes, carry forward the union of their nonduplicate citations and content; never replace one publication list with another branch's older version. Do not copy sibling-only signal files into #40. A single evidenced defect should yield one primary finding even when multiple literature sources corroborate it.

**Evidence limits:** Each added link cites the _specific subsection_ of the author-published `SKILL.md` at one pinned source revision. These are author recommendations, **not** empirical proof that a given codebase contains the defect. The source's tool-specific CRAP and similarity thresholds remain optional triage aids, not Iron Bro acceptance gates. No source text is reproduced in the catalog beyond short identification phrases.
