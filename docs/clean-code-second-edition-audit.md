# Clean Code, Second Edition — differential signal audit

**Status:** the supplied EPUB is verified. **Sequential complete-review progress: Chapters 1–6 of 37; Chapters 7–37 and the appendix remain pending for this method.** Earlier selective extraction of ten candidate signals from later chapters is retained provisionally and must be rechecked when those chapters are reached in order. **Not a claim of a completed 37-chapter close reading.** This is a stacked follow-up to [PR #31](https://github.com/KiT-Maverik/iron-bro/pull/31), based on its `content/clean-code` branch.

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

## Sequential chapter-by-chapter decision log

**Audit rule:** finish chapters in book order, including headings, examples, false-positive boundaries and any relevant existing catalog/PR #30 matches. For each actionable idea choose **new**, **enrich existing with a second-edition supporting publication**, **already covered**, or **not a code-review signal**. Every promotion must cite the *second edition* with a source heading and EPUB printed-page marker; preserve existing first-edition citations. Do not mark a chapter complete merely because its table of contents was previously skimmed.

### Chapter 1 — Clean Code (pp. 1–16): complete

- **There Will Be Code / Bad Code / Attitude / The Primal Conundrum:** requirements, code precision, maintenance friction and accumulating technical debt: fundamental framing, but not a standalone review condition with independent detection/remediation. **Not promoted**.
- **What Is Clean Code? / Productivity / Livability:** clean code is maintainable rather than perfect; specific smells already covered by existing code-quality, architecture, testing and documentation signals. **Already covered / editorial exception guidance**, no broad "unclean code" signal.
- **We Read More Than We Write / The Boy Scout Rule:** readability and incremental local improvement support existing `CC-022`, `AR-005` and `CC-037` conceptually, but this chapter offers no additional precise diagnostic mechanism beyond later dedicated chapters; **no extra publication citation added merely for generic endorsement**.
- **Decision:** 0 new, 0 enriched. **Chapter closed for initial extraction**, subject to later cross-chapter consistency audit.

### Chapter 2 — Clean That Code! (pp. 19–40): complete

- **Roman numeral cleanup / The Cleaning Process (pp. 19–37):** small reversible transformations with tests retained; existing **`CC-037`** enriched and second-edition citation added (pp. 30–37). Function extraction, decipherability, repeated conditional checks and obscure encodings are already covered by `AR-005`, `CC-019`, `CC-022`, and Refactoring.Guru records in PR #30. Do not promote personal preferences around regex or intermediate representations by themselves.
- **Grok3 postscript (pp. 37–40):** the tool produced compiling/passing code and tests, yet its test suite did not reject the invalid Roman numeral `IM`; the author evaluates the generated tests independently of the code. Existing **`TE-017`** enriched with a concrete failure-to-test negative input and a new-edition citation (pp. 38–40). Existing **`CC-055`** enriched with the related independent-oracle problem and new-edition citation (pp. 37–40). Keep `CC-055` framed as a conditional Iron Bro inference, not a blanket allegation that AI tests are bad.
- **Conclusion / Postscript Conclusion:** author ownership and continued skills are professional principles, not independently detectable code defects. **Decision:** 0 new; **2 parent-catalog records (`CC-037`, `TE-017`) and 1 new PR #39 candidate (`CC-055`) enriched**, preserving their IDs/attribution.

### Chapter 3 — First Principles (pp. 41–70): complete

- **Everything Small, Well Named, Organized, and Ordered / Functions (pp. 41–43):** naming and small focused functions are already covered by `CC-022`, `AR-005`, `CC-019`. **No arbitrary line count** signal.
- **Conference room / rental catalog refactoring (pp. 43–68):** separation of pricing, tax and discount change drivers → **`AR-005`** now cites Ch. 3 pp. 46–49. Incrementally preserving an existing test baseline → **`CC-037`** now cites Ch. 3 pp. 43–68. Inversion of high-level rental policy dependency on lower-level catalog details → **`CC-054`** now cites Ch. 3 pp. 50–69. Separating high-level policy for more independent compilation/redeployment → **`CC-057`** now cites Ch. 3 pp. 49–69. The latter two are different mechanisms: layer direction versus stability/release coupling.
- **Independent Deployability / A Final Thought (pp. 68–70):** build and deployment independence is a *trade-off*, not a universal mandate: the book acknowledges added indirection and a possible (usually insignificant) runtime cost. These qualify exceptions to `CC-054` and `CC-057`; speculative decomposition and unnecessary abstractions already covered by `AR-009`.
- **Decision:** 0 new; **2 parent-catalog records (`AR-005`, `CC-037`) and 2 new PR #39 candidates (`CC-054`, `CC-057`) enriched**, preserving attribution.

### Chapter 4 — Meaningful Names (pp. 71–88): complete

- **Intention Revealing / Build a System of Names / Avoid Disinformation / Meaningful Distinctions / Pronounceable and Searchable Names / Appropriate Length (pp. 72–80):** supported by **`CC-022`**, now cites Ch. 4 pp. 71–88. In particular, missing units, misleading collection-type names, near-identical identifiers, numbered variables, opaque local scope and unsearchable shared identifiers are reviewable only when they cause meaningful confusion or maintenance cost, not based on length alone.
- **Avoid Encodings / Parts of Speech / Keyword Parameters (pp. 80–83):** encoded types and naming syntax already part of `CC-022` and `RG-RT-017` (operation names misrepresent behavior); broad positional/flag argument contracts already covered in PR #30's `RG-CS-004`. Language-specific keyword arguments are an option, **not a universal required refactor**.
- **Pick One Word per Concept / Domain Naming (pp. 83–84):** shared vocabulary across otherwise equivalent modules covered by **`AR-006`**, now cites Ch. 4 pp. 83–85. True semantic differences warrant distinct terms.
- **Meaningful Context / Gratuitous Context / Final Words (pp. 84–88):** no new standalone finding: code contexts and misleading or redundant name prefixes belong to `CC-022`; primitive obsession maps to **`RG-CS-003`** in PR #30. The book explicitly recognizes audience-dependent naming and legitimate variation. **No mandatory universal naming style**.
- **Decision:** 0 new; **2 parent-catalog records (`CC-022`, `AR-006`) enriched**; PR #30 overlap noted for later source-attribution synchronization.

### Chapter 5 — Comments (pp. 89–116): complete

**Source:** the user's supplied second-edition EPUB `OEBPS/xhtml/ch05.xhtml`, including all 32 named subsection headings, the initial argument, Good Comments/Bad Comments, two prime-generator listings and the conclusion. **Decision:** **0 new signals**. **6 parent-catalog records enriched** in PR #39 (`DO-001`, `DO-002`, `DO-004`, `CC-010`, `CC-022`, `CC-043`), and **2 existing Refactoring.Guru records enriched on PR #30's own branch** (`RG-CS-013` Comments and `RG-CS-016` Dead Code). Every edited record now has a separate `Clean Code (2nd ed.)` entry in `supportingPublications` with an EPUB-verified printed-page range. No copy of PR #30 records was introduced into PR #39. IDs and reporter provenance remain unchanged.

**Materially changed recommendation:** Unlike the first edition, whose TODO guidance favored recognizable in-source reminders, Chapter 5 (p. 106, “TODO Comments”) explicitly says the author changed his position and now does not check in TODO comments. He completes/removes the need for the task or moves it into a backlog. **`DO-004` preserves the user's original finding** (important unfinished work buried in ordinary comments) while distinguishing two risks: a task without discoverable tracking and a committed TODO that is searchable but lacks ownership/acceptance criteria. It recommends a canonical backlog by default, while acknowledging repositories with intentional, enforceable temporary `TODO (BLOCKER)` policy. No blanket “any TODO is bad” signal.

#### Complete subsection-to-signal mapping

| Section (printed starting page) | Decision / signal mapping and important boundary |
| --- | --- |
| Compensating for Failure (89) | **Already covered** by `RG-CS-013` and `CC-022`; prose is not a universal failure if a contract or reason cannot be expressed clearly in code |
| Hidden or Obscured Comments (90) | **Not a signal:** author’s red IDE coloring is preference; remove low-value comments based on evidence, not syntax highlighting |
| Lying Comments (91) | **Enrich `RG-CS-013`**: detached/stale prose must be checked against current behavior, not treated as authoritative |
| Comments That Are Too Intimate (91) | **Covered `DO-002`**: explanation comprehensible only after reading unrelated code fails to provide discoverable context |
| Comments Do Not Make Up for Bad Code (92) | **Covered `RG-CS-013` / `AR-005`**: simplify an opaque implementation rather than decorating it |
| Explain Your Intent in Code (92) | **Enrich `CC-022` / `RG-CS-013`**: meaningful predicate name can replace a line describing benefit-eligibility conditions |
| Legal Comments (92) | **Valid exception** for `DO-001`, `CC-010`: licensing/legally required attribution may belong in the source |
| Informative Comments (93) | **Valid with conditions** for `DO-002`: explain contract/pattern/regex meaning; regex example reveals that prose can claim more than the code validates |
| Explanation of Intent (94) | **Valid exception + enrich `CC-043`**: rationale for surprising decisions may matter; the newly added “Future Bob” note says spawning 25,000 threads does not demonstrate the relevant race interleaving |
| Clarification (95) | **Covered `DO-002`**: useful around an external/unmodifiable interface, but the example itself includes a mistaken clarifying assertion |
| Warning of Consequences (95) | **Enrich `DO-002`**: explain concrete restrictions (e.g. `SimpleDateFormat` thread unsafety); ignored slow test with declared reason is not by itself the unresolved-specification risk `CC-025` |
| Amplification (96) | **Covered `DO-002`**: keep a high-value explanation of why a subtle `trim()` affects parsing semantics |
| Javadocs (and Their Ilk) in Public APIs (97) | **Valid exception** for `DO-001` / `DO-002`: discoverable public contracts are valuable; no mechanical docs-per-member mandate |
| Mumbling (97) | **Covered `RG-CS-013` / `DO-002`**: unclear comment in an empty catch neither proves nor correctly documents safe defaults |
| Redundant Comments (98) | **Enrich `DO-001`**: a method header restating visible implementation provides no additional contract |
| Misleading Comments (99) | **Enrich `RG-CS-013`**: “returns when closed becomes true” differs from a timed wait and can mislead callers |
| Redundancy and Imprecision (99) | **Enrich `DO-001`**: Tomcat field Javadocs repeat fields and introduce ambiguous “component/container” terminology |
| Mandated Comments (102) | **Enrich `DO-001`**: required documentation on every trivial field/function creates boilerplate |
| Journal Comments (102) | **Enrich `CC-010`**: revision journals duplicate version-control history |
| Noise Comments (103) | **Enrich `DO-001`**: constructor/getter/field restatements; a justified exception-comment may still be important |
| Scary Noise (105) | **Covered `DO-001`**: duplicated low-information Javadocs; not a separate kind of failure |
| TODO Comments (106) | **Materially revised / enrich `DO-004`**, see detailed first-vs-second-edition decision above |
| Use a Function or a Variable Instead of a Comment (106) | **Enrich `CC-022` / `RG-CS-013`**: name meaningful dependency concepts instead of adding prose that requires local code archaeology |
| Position Markers (107) | **Covered `DO-001`** where noisy banners obscure useful sections; rare helpful navigation banners are valid |
| Attributions and Bylines (107) | **Enrich `CC-010`**: “added by,” PR/Jira history and authorship belong in the canonical tracker unless legally required |
| Commented-Out Code (107) | **Enrich `RG-CS-016` in PR #30**: committed disabled implementation is not a safe substitute for version history; local debugging is a valid exception |
| HTML Comments (108) | **Covered `DO-001`** when source documentation is unreadable due to unnecessary markup; render-target formatting may still be legitimate |
| Nonlocal Information (108) | **Enrich `DO-002`**: setter comment duplicates a default port owned by another part of the application |
| Too Much Information (109) | **Covered `DO-001`**: full historical/RFC explanations in local comments may obscure the relevant reference; concise source links can help |
| Unobvious Connection (109) | **Enrich `DO-002`**: PNG-buffer comment fails to identify what its “filter bytes” and 200-byte allowance refer to |
| Function Headers (110) | **Enrich `CC-022` / `DO-001`**: meaningful function signature can replace a redundant large header |
| Javadocs in Nonpublic Code (110) | **Covered `DO-001`**: blanket generated documentation for internal helpers is not a requirement; public API is the counterexample |
| Example, prime-generator before/after (111–114) | **Existing coverage:** `RG-CS-013`, `CC-022`, `AR-005`, `DO-001`; retains two explanatory comments, including the non-obvious square-root loop-limit rationale |
| Conclusion (114–115) | **Not promoted:** a principle balancing code and prose, rather than a separate diagnosable failure |

**False-positive guardrail:** never report a comment merely for existing, being long, or expressing intent. Legal/license requirements, verified public APIs, non-obvious concurrency/rationale warnings, externally fixed contracts and important algorithmic invariants may require prose. Conversely, correct code does not make a *contradictory* comment harmless. Choose the root-cause-specific signal, not every overlapping general comment label.

### Chapter 6 — Formatting (printed pp. 117–136): complete

**Primary source:** uploaded second-edition EPUB, `OEBPS/xhtml/ch06.xhtml`. Read all chapter text, both statistical charts' accompanying interpretations, and illustrative Java snippets (including `BoldWidget`, `ReporterConfig`, `TestSuite`, `WikiPageResponder`, `Assert`, `FitNesseExpediter`, `FitNesseServer`, `CommentWidget`, `CodeAnalyzer`). The author opens by saying the chapter has changed little since the first edition; the sampled projects are from decades ago. Do not treat these historical distributions as modern validation thresholds.

**Result: 0 new signals; 5 parent-catalog signals enriched** with separate `Clean Code (2nd ed.)` publications: `CC-045`, `AR-006`, `AR-005`, `DO-001`, `CC-020`. Existing IDs, author-attribution fields and first-edition publications were preserved. No files from PR #30 copied to this branch.

| Chapter section / printed page | Decision | Actual diagnostic distinction |
| --- | --- | --- |
| Intro / The Purpose of Formatting (117–118) | **Enrich `AR-006`** | Formatter/team consistency can make visual scope and concept boundaries predictable. **Reject** the broad "code looks unprofessional" accusation as lacking a testable code defect |
| Vertical Formatting (118–119) | **Enrich `AR-005`** | Historical sample projects show small files can support large systems. **Reject** absolute 200- or 500-line file-size rules; investigate independent responsibilities and demonstrated navigation cost |
| Vertical Openness between Concepts (120–121) | **Covered `AR-006`** | Blank lines can reveal different conceptual units; avoid a warning for every missing blank line if canonical autoformatting or existing conventions already suffice |
| Vertical Density (121–122) | **Enrich `DO-001`** | `ReporterConfig` repeats trivial field information in Javadocs and breaks a tightly related visual unit; distinguish genuinely useful contractual docs |
| Vertical Distance (122) | **Enrich `CC-045`** | Closely related implementation pieces become hard to discover when scattered; physical distance **alone** is not evidence of a defect |
| Variable Declarations (122–124) | **Enrich `CC-045`** | Prefer local declarations near actual use and class fields in a predictable place, but there is no universal prohibition on legitimate shared scope or language-specific declaration layouts |
| Dependent Functions (125–126) | **Enrich `CC-045`; `CC-020`** | Caller/callee proximity aids top-down reading where practical; the `FrontPage` default passed by a higher-level handler rather than buried in `getPageNameOrDefault` is a **positive example** of policy ownership |
| Conceptual Affinity (126) | **Enrich `CC-045`** | Related `Assert` method variants belong discoverably together, even without direct calls; no mandate to put every reused function in one file |
| Horizontal Formatting (127–128) | **Not promoted** | The source mentions 80/100/120-column preferences and the author's personal 120-column soft limit. They are not context-independent code-quality findings |
| Horizontal Openness and Density (128–129) | **Covered `AR-006`** | Space around operators and arguments conveys local structure, but precedence-aware artistic spacing can conflict with standard autoformatters; prefer the established tool output |
| Horizontal Alignment (129–130) | **Covered `AR-006`; enrich `AR-005`** | Visually aligned assignment/declaration columns are a preference; a very long list of fields may **suggest** a cohesion review, not prove an oversized class |
| Indentation (130–132) | **Covered `AR-006`** | Inconsistent or misleading nesting layout can impede understanding of scopes. Standard formatter fixes take precedence over new architecture signals |
| Breaking Indentation (132) | **Not promoted** | The author generally prefers expanded one-line blocks but explicitly accepts occasional single-line getters; reject style-only mandatory expansions |
| Team Rules (132–133) | **Enrich `AR-006`** | Agree on and automate project-wide formatting; do not prescribe the author's personal brace style or a duplicate style policy |
| Uncle Bob's Formatting Rules (133–134; ending page markers through 136) | **Not promoted** | `CodeAnalyzer` provides a concrete style example. No additional independent failure condition emerges from the listing |

**Source-fidelity / false-positive safeguards:** This chapter discusses *communication through layout* more than functional bugs. `AR-006` is appropriate only for material, unjustified divergence in equivalent responsibilities; formatter-only discrepancies should normally be corrected automatically instead of yielding an agent issue. `CC-045` requires a real discovery/maintenance burden; `AR-005` requires evidence of separate responsibilities; `DO-001` excludes essential contract/rationale documentation; `CC-020` requires an actual configuration-ownership mismatch. Do not diagnose based solely on indentation width, alignment columns, blank-line spacing, or hard numerical line-length limits.

### Chapters 7–37 and the appendix

**Not yet completed sequentially.** The initial batch of `CC-049`–`CC-058` remains provisional, from selected later sections rather than full chapter audits. **Next: Chapter 7 — Clean Functions.**

## Entire-book chapter inventory and next editorial pass

Legend: **Sequential source audit complete** = the chapter has been read in order and each actionable mechanism mapped to new/enrich/existing/not-a-signal. **Deep pass** = selected source passages read earlier for provisional signal extraction but full sequential chapter audit is still pending. **Screened** = headings and representative passages examined earlier, **not** yet sequentially audited and not cleared as complete. An existing-signal mapping below is a **tentative deduplication lead**, not proof that the chapter contains nothing new.

| Chapter | Topic | Current coverage / follow-up |
| --- | --- | --- |
| 1 | Clean Code | **Sequential source audit complete**; 0 new, 0 files edited. General readability, boy-scout maintenance and livability principles already reflected in contextual catalog; no independent new finding established |
| 2 | Clean That Code! | **Sequential source audit complete**; 0 new; cited/enriched `CC-037`, `CC-055`, `TE-017` with new-edition source pages. Small-step refactoring and AI test gaps |
| 3 | First Principles | **Sequential source audit complete**; 0 new; cited/enriched `AR-005`, `CC-037`, `CC-054`, `CC-057`. SRP/OCP/DIP and deployable component boundaries |
| 4 | Meaningful Names | **Sequential source audit complete**; 0 new; cited/enriched `CC-022`, `AR-006`. Primitive Obsession and long-argument examples deferred to existing PR #30 findings |
| 5 | Comments | **Sequential complete**; 0 new, 6 parent-catalog records enriched in PR #39 and 2 Refactoring.Guru records sourced in PR #30; explicit 32-subsection mapping above |
| 6 | Formatting | **Sequential complete:** 0 new, 5 parent-catalog signals enriched with second-edition citations; all named sections mapped above |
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

**Keep this stacked [PR #39](https://github.com/KiT-Maverik/iron-bro/pull/39) as Draft; do not merge it independently while PR #31 remains unmerged.**
