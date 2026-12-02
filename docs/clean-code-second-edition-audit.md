# Clean Code, Second Edition — differential signal audit

**Status:** source EPUB verified; first substantive extraction pass committed. **Not a claim of a completed 37-chapter close reading.** This is a stacked follow-up to [PR #31](https://github.com/KiT-Maverik/iron-bro/pull/31), based on its `content/clean-code` branch.

## Editions and source integrity

- Baseline: Robert C. Martin, *Clean Code* (1st ed., 2008), ISBN 9780132350884; parent PR contains **48** new first-edition signals (`CC-001`–`CC-048`).
- New primary source: Robert C. Martin, *Clean Code: A Handbook of Agile Software Craftsmanship* (2nd ed., released 2025; book copyright © 2026), ebook ISBN **9780135398548**, print ISBN **9780135398579**. [Official publisher edition](https://www.pearson.com/en-us/subject-catalog/p/clean-code-a-handbook-of-agile-software-craftsmanship-2nd-edition/P200000013239/9780135398579).
- The supplied EPUB's internal metadata identifies **Robert C. Martin**, `Clean Code`, 2026 copyright, ISBN 9780135398548, and its navigable contents contain **37 numbered chapters in four parts**, plus an appendix.
- Printed-page locators below come from EPUB page markers; they are not file/reader position counters. The source EPUB is **not** committed to GitHub. Signal narratives are original paraphrases.

## Substantively reviewed new findings (batch 1)

| Source in second edition | Editorial decision | Distinguishing diagnostic mechanism |
| --- | --- | --- |
| Ch. 19 LSP, pp. 351–354 | **Candidate `CC-049` — dedup boundary review required** | A *legitimate* subtype/interface implementation violates a **behavioral** contract; exclude inherited unsupported capabilities already covered by `RG-CS-007` in PR #30 and `CC-008` |
| Ch. 19 ISP, pp. 354–356 | **New `CC-050`** | A client suffers actual change/build/test coupling from **unused interface members**; not just a large interface |
| Ch. 20 ADP, pp. 373–378 | **New `CC-051`** | A cross-component dependency **cycle** impedes independently managed packages, distinct from illegal private imports (`AR-018`) |
| Ch. 20 CCP, pp. 370–371 | **New `CC-052`** | Recurring same-reason changes force lockstep **component releases**; distinct from generic source-level shotgun surgery |
| Ch. 20 CRP, pp. 371–373 | **New `CC-053`** | Consumers adopt **unrelated component dependencies** through mismatched reuse/release grouping; distinct from `DE-011`'s raw transitive-size concern |
| Ch. 26 Clean Boundaries, pp. 461–474; Ch. 27 Dependency Rule, pp. 476–480 | **New `CC-054`** | Independent core policy depends on outer-layer **framework/transport/persistence types**, distinct from `CC-031` vendor leakage and `CC-035` runtime wiring |
| Ch. 17 Programming by Prompt, pp. 319–328 | **New `CC-055`** | AI-produced implementation and tests follow the **same unverified contract assumption**; this common-mode-oracle warning is an explicit **editorial inference** from the author's prompt/specification discussion |
| Ch. 32 Mutation Testing, Semantic Stability, pp. 529–531 | **New `CC-056`** | A meaningful behavioral mutation **survives despite existing tests exercising the critical code**; distinct from `TE-015` metric manipulation and `TE-007` missing coverage tooling |
| Ch. 20 SDP, pp. 378–383 | **New `CC-057`** | A stable, widely depended-on component constrains a volatile implementation; not just a cycle or a layer violation |
| Ch. 28 Harm to Function, pp. 497–500 | **New `CC-058`** | Reused control flag reaches still-executable retired behavior in supported mixed versions; not ordinary unused code |

All ten candidates are **literature-derived**, **not reports of observed incidents**. They retain conditional detection, falsification checks, scoped remedies, and exceptions. These are context-sensitive prompts for reviewers, not categorical design commandments. **Borderline overlap:** `CC-049` and PR #30's `RG-CS-007` share substitutability symptoms. `CC-049` is deliberately restricted to incorrect implementation of an otherwise legitimate interface/subtype contract, while `RG-CS-007` concerns a poor inheritance relationship or irrelevant inherited capabilities. Recheck this distinction in independent review; merge the attribution into `RG-CS-007` rather than duplicate if the distinction is not useful. Cross-check overlapping open [PR #30](https://github.com/KiT-Maverik/iron-bro/pull/30) before any future near-duplicate addition.

## Entire-book chapter inventory and next editorial pass

Legend: **Deep pass** = source passages examined and concrete decision recorded; **Screened** = source headings and representative passages inspected, but not yet complete line-by-line signal extraction. An existing-signal mapping below is a **tentative deduplication lead**, not proof that the chapter contains nothing new.

| Chapter | Topic | Current coverage / follow-up |
| --- | --- | --- |
| 1 | Clean Code | Screened; core code quality, no independent new mechanism established |
| 2 | Clean That Code! | Screened; incremental cleanup and Grok3 case study; compare `CC-037`, `CC-055` |
| 3 | First Principles | Screened; organization and independent deployability; inspect against `CC-052` |
| 4 | Meaningful Names | Screened; compare `CC-022`, `AR-006` |
| 5 | Comments | Screened; compare documentation signals and PR #30 comments smell |
| 6 | Formatting | Screened; separate significant readability effects from preference |
| 7 | Clean Functions | Screened; compare `AR-005`, `CC-019` |
| 8 | Function Heuristics | Screened; compare `CC-003`, `CC-029`, existing Refactoring.Guru work |
| 9 | The Clean Method | Screened; compare `CC-037` |
| 10 | One Thing | Screened; compare `AR-005`, `AR-009` |
| 11 | Be Polite | Screened; compare `CC-045` |
| 12 | Objects and Data Structures | Screened; compare `CC-028`, `CC-027`, PR #30 |
| 13 | Clean Classes | Screened; compare `AR-005`, `CC-028` |
| 14 | Testing Disciplines | Screened; TDD/TCR are practices, not defect evidence by themselves; inspect `TE-008`, `CC-037` |
| 15 | Clean Tests | Screened; compare `TE-002`, `TE-011`, `TE-020` |
| 16 | Acceptance Testing | Screened; compare `CC-023`, `TE-017` and CI validation |
| 17 | AIs, LLMs, and God Knows What | **Deep pass**; `CC-055`; regeneration/drift overlaps `CC-037` and deserves source attribution review |
| 18 | Simple Design | Screened; compare `AR-009`, `AR-010`, `CC-023`; book's 100% coverage is an aspirational position, **not** an Iron Bro threshold |
| 19 | SOLID Principles | **Deep pass LSP/ISP**; `CC-049`, `CC-050`; OCP/DIP overlap other architecture signals |
| 20 | Component Principles | **Deep pass**; `CC-051`–`CC-053` and `CC-057`; SAP requires follow-up |
| 21 | Continuous Design | Screened; compare `AR-005`, `CC-019`, `TE-006`; further section review pending |
| 22 | Concurrency | Screened incl. 2025 update heading; compare `CC-016` and `CC-038`–`CC-044`; review report details |
| 23 | Two Values of Software | Screened; philosophy, seek code-observable condition before promotion |
| 24 | Independence | Screened; compare `CC-052`, `CC-054` |
| 25 | Architectural Boundaries | Screened; compare `CC-054`, `CC-035` |
| 26 | Clean Boundaries | **Deep pass on boundary mechanisms**; `CC-054` with `CC-031` dedup checks |
| 27 | Clean Architecture | **Deep pass on Dependency Rule**; `CC-054` |
| 28 | Harm | **Deep pass on the feature-flag/mixed-version example**; `CC-058`; broader ethical responsibilities are not, alone, code signals |
| 29 | No Defect in Behavior or Structure | Screened; compare `CC-037` and general architecture signals |
| 30 | Repeatable Proof | Screened; compare `CC-023`, `CC-056` |
| 31 | Small Cycles | Screened; compare `CI-001`, `CC-001`, `CC-002`; assess concrete release hazards |
| 32 | Relentless Improvement | **Deep pass on mutation/semantic stability**; `CC-056` |
| 33 | Maintain High Productivity | Screened; workflow/feedback guidance usually outside standalone code signals |
| 34 | Work as a Team | Screened; no automatic signal for collaboration preferences |
| 35 | Estimate Honestly and Fairly | Screened; estimations are not intrinsic code smells |
| 36 | Respect for Fellow Programmers | Screened; ethical principle, not a detectable defect by itself |
| 37 | Never Stop Learning | Screened; professional value, not a standalone code signal |
| Appendix | Clean Code Debate | TOC inspected; inspect substantive objections/qualifications before closing audit |

## Remaining validation and editorial work

- [x] Verify the supplied second-edition EPUB metadata, full chapter list and the passages used for new records.
- [x] Add ten nonduplicate, testable **candidate** signals with chapter/page-specific second-edition references.
- [ ] Finish close reading of the **screened** chapters and the debate appendix; revisit all candidate additions.
- [ ] Check original first-edition passages and PR #30 overlaps where a distinction is borderline.
- [ ] Validate every new signal's frontmatter, category names, attribution, links, internal references and source fidelity; run executable repository checks where possible.
- [ ] Conduct independent technical/editorial review before changing this PR from Draft.

**Do not merge PR #37 independently while PR #31 remains unmerged.**
