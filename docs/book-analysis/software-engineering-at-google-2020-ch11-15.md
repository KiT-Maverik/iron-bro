# Software Engineering at Google (2020) — Batch 3: Chapters 11–15

**Consolidation status:** This five-chapter batch has been integrated into the single parent Draft PR #58. Historical references below to a separate open child or a pending integration describe the state when the batch was authored. Full CI checks and final independent editorial review remain outstanding; parent #58 is not merged into `master`.

## Source and boundaries

- **Book:** Titus Winters, Tom Manshreck, and Hyrum Wright (curators), _Software Engineering at Google: Lessons Learned from Programming Over Time_. O'Reilly Media, first edition, 2020 (supplied complete 602-page PDF).
- **Publisher:** https://oreil.ly/software-engineering-at-google
- **Printed pages:** Chapter 11 (207–230), 12 (231–256), 13 (257–280), 14 (281–309), 15 (311–323).
- **Parent:** #58. **Earlier children:** #59 (Ch. 1–5), #60 (Ch. 6–10). This third child is an independent draft based on the parent branch, not on either open sibling.
- **Scope:** verifiable, repeatable repository and code-review findings. This book's practices are contextual, not universal laws. Paraphrase findings rather than copying book passages.

## Chapter-by-chapter results

| Chapter and source section                                                                                    | Analysis and resulting signal decision                                                                                                                                                                                                                                                                                                              |
| ------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **11. Testing Overview** — Designing a Test Suite: Test Size; Test Scope                                      | The book's size classification is about isolation, runtime resources and determinism, while scope is the breadth of code verified. Cite **TE-004** for practical focused versus broad validation without imposing Google's small/medium/large labels.                                                                                               |
| **11. Testing Overview** — A Note on Code Coverage                                                            | A coverage ratio records code execution, not assertion strength. Cite existing **TE-015**, which already requires a demonstrated mismatch between apparent coverage and behavioral confidence; do not introduce a threshold-based signal.                                                                                                           |
| **11. Testing Overview** — Testing at the Speed of Modern Development; The Limits of Automated Testing        | Machine-checkable stable regression cases can be automated, while subjective and exploratory evaluation remains human. Cite **TE-023**; do not ban manual testing. Chapter 11 also reinforces **TE-005** on tests being actually exercised in the intended CI gate; its existing Supporting Publications entry was updated directly on sibling #59. |
| **12. Unit Testing** — Preventing Brittle Tests: Test via Public APIs; Test State, Not Interactions           | **TE-011 enriched**: prefer public behavioral outcomes over incidental collaborator call sequences, with explicit side-effect/interaction exceptions. No universal prohibition on mocking or interaction testing.                                                                                                                                   |
| **12. Unit Testing** — Writing Clear Tests: Test Behaviors, Not Methods; Make Your Tests Complete and Concise | **TE-002 enriched**: avoid packaging independent behaviors merely because one production method implements them; one cohesive test may have multiple assertions.                                                                                                                                                                                    |
| **12. Unit Testing** — Tests and Code Sharing: DAMP, Not DRY; Shared Setup; Shared Helpers and Validation     | **TE-003 enriched**: trace whether shared fixtures and validator helpers hide relevant inputs or independent expected outcomes. A few repeated visible test facts can aid comprehension; deliberate shared infrastructure remains valid.                                                                                                            |
| **13. Test Doubles** — Real Implementations; Stubbing: The Dangers of Overusing Stubbing; Interaction Testing | **TE-012 enriched**: avoid large mock/stub arrangements that restate assumptions rather than exercising relevant realistic behavior. Keep justified test doubles at costly/external boundaries.                                                                                                                                                     |
| **13. Test Doubles** — Faking: The Fidelity of Fakes; Fakes Should Be Tested                                  | **New SEG-006**: a reusable fake demonstrably disagrees with its real implementation on a consequential contract. Separate from excessive mock count (**TE-012**) and unrealistic fixture data (**TE-021**).                                                                                                                                        |
| **14. Larger Testing** — Common Gaps in Unit Tests; The System Under Test; Types of Larger Tests              | **TE-024 enriched**: verify an actual production-relevant composition boundary, not every class or every unit test. **SEG-006** additionally cites Chapter 14's "Unfaithful doubles" discussion.                                                                                                                                                    |
| **14. Larger Testing** — The System Under Test: Hermeticity; Large Tests and the Developer Workflow           | **TE-020 enriched**: shared state and external services can make larger tests nondeterministic, but isolation should preserve sufficient real-system fidelity.                                                                                                                                                                                      |
| **14. Larger Testing** — Large Tests and the Developer Workflow: Owning Large Tests                           | **New SEG-008**: consequential shared integration suites lack actionable responsibility for triage and maintenance, _only_ when the existing ownership model does not supply a workable path. A named individual per test is not required.                                                                                                          |
| **14. Larger Testing** — Test Data                                                                            | **TE-021** in sibling #59 is the canonical signal for behavior-relevant unrealistic test fixtures, not a new batch-3 signal. Chapter 14 attribution was added directly to sibling #59 alongside its earlier Chapter 4 citation.                                                                                                                     |
| **15. Deprecation** — Why Is Deprecation So Hard?; Deprecation During Design; Types of Deprecation            | Cite **AR-011** on real consumer/compatibility constraints; it is not safe to delete a deprecated API based only on local search.                                                                                                                                                                                                                   |
| **15. Deprecation** — Managing the Deprecation Process: Milestones; Deprecation Tooling                       | **AR-019 enriched**: unfinished cleanup after completion differs from legitimate controlled coexistence during migration.                                                                                                                                                                                                                           |
| **15. Deprecation** — Deprecation Warnings; Deprecation Tooling: Preventing Backsliding                       | **New SEG-007**: new consumers adopt a demonstrably deprecated interface during an active migration when a viable supported replacement exists. Require evidence of new adoption after the policy decision; existing consumers may remain intentionally.                                                                                            |

## Change inventory (this child)

- **3 new signals:** `SEG-006` (fake/real contract mismatch), `SEG-007` (deprecation backsliding), `SEG-008` (unowned consequential larger test suites).
- **7 substantive enrichments:** `TE-002`, `TE-003`, `TE-011`, `TE-012`, `TE-020`, `TE-024`, `AR-019`.
- **4 Supporting Publications only:** `TE-004`, `TE-015`, `TE-023`, `AR-011`.
- **Two cross-child source updates completed on sibling #59:** `TE-005` (Ch. 11) and `TE-021` (Ch. 14). They were updated directly in their existing files to avoid competing edits in this child.

## Rejected, consolidated and constrained candidate groups (12)

1. **No 70/20/10 unit/integration/E2E ratio:** guidance on balancing test sizes is contextual; existing TE-004 covers genuine lack of useful tiers.
2. **No automatic issue for missing 100% coverage:** line coverage is not a correctness proof; TE-015 describes concrete uninformative assertions/claims.
3. **Every large test is bad:** larger tests are needed for fidelity; test scope and resource size are distinct, and TE-024 covers specific integration risks.
4. **No blanket requirement to remove all manual tests:** exploration, accessibility judgment and media quality may require people; TE-023 is specifically about repeatable automatable acceptance regressions.
5. **One test per production method:** weak behavior isolation mapped to TE-002 instead of introducing a separate method-naming signal.
6. **No 'one assertion statement' rule:** multiple assertions for a single behavior can be appropriate.
7. **No unconditional DRY mandate for tests:** excessive indirection in shared test helpers maps to TE-003; justified reuse is valid.
8. **No unconditional ban on mocks or stubs:** overuse maps to TE-012; fake/real contractual divergence is independently actionable as SEG-006.
9. **Verify one collaborator call sequence by default:** incidental interaction assertions are covered by TE-011; externally required side effects and ordering remain valid.
10. **No universal ban on shared large-test environments or timed waits:** demonstrated state leakage maps to TE-020; sleeps are suspicious only if a reliable event-driven condition can replace a brittle wait. Existing retry/timeout signal TE-019 remains canonical for retry masking.
11. **Every test must carry a person-level ownership tag:** SEG-008 requires a consequential missing _actionable_ ownership path, not a formatting rule.
12. **All old APIs must be immediately removed or all warnings must be fatal:** legitimate deprecations may be advisory or staged; AR-011, AR-019 and SEG-007 are mutually differentiated by consumer obligations and migration stage.

## Semantic overlap and integration decisions

- **SEG-006 ↔ TE-012/TE-021/TE-024:** use SEG-006 only for an identified incorrect substitute implementation contract. General reliance on mocks remains TE-012; test-input mismatch is TE-021; untested production wiring is TE-024.
- **SEG-007 ↔ AR-011/AR-019:** active migration _new-callsite regression_ versus unjustified compatibility retention versus obsolete reachable paths after declared migration completion. The same code location should not produce duplicate findings for one mechanism.
- **SEG-008 ↔ GH-008/TE-020/CI-019:** a missing maintainable test-scope ownership path is different from generic repository governance, a test-state isolation problem, or an explicitly ignored red quality gate.
- **Existing signal content is preserved** except targeted diagnostics and addition of structured `supportingPublications` attribution. No previously assigned IDs or human-attributed context changed.

## Verification and outstanding work

- [x] Read chapters 11–15 in supplied PDF; examined original pages and the relevant test diagrams/section structure.
- [x] Inspect applicable catalog records and apply semantic deduplication.
- [x] Write full required signal sections, exceptions, concrete diagnosis, source metadata.
- [x] Record decisions for each chapter and declined candidate groups.
- [ ] Execute full repository lint, types or CI checks; GitHub-only authoring has not run them.
- [x] Add chapter 11/14 citations directly to sibling #59 (commits `c9e8a0fa1b07af07f7df4a2a5c17373d417a1d80`, `d822ce457543e7bd94c0a3566ac36eaa47c72002`).\n- [ ] Verify those sibling citations survive parent integration.
- [ ] Perform independent final multi-PR overlap/metadata audit before merging any child.

**Cumulative coverage:** 15 / 25 source chapters examined across the three _open_ child PRs (60%), **not** yet merged into parent #58. Next batch: **16–20** (Version Control and Branch Management; Code Search; Build Systems and Build Philosophy; Critique: Google's Code Review Tool; Static Analysis). Stop after this batch pending the next `go`.
