# Clean Code, Second Edition — differential signal audit

**Status:** the supplied EPUB is verified. **Sequential complete-review progress: all 37 chapters and The Clean Code Debate appendix (printed pp. 561–614) have now been reviewed in source order.** All sixteen new second-edition candidates, including CC-056 (Chapter 32) and CC-064 (appendix), have now had their supporting passages and source chapters examined. Remaining work concerns cross-catalog technical review, metadata checks, executable repository tests and independent editorial validation. The source-order chapter-and-appendix reading is complete. This is a stacked follow-up to [PR #31](https://github.com/KiT-Maverik/iron-bro/pull/31), based on its `content/clean-code` branch.

## Editions and source integrity

- Baseline: Robert C. Martin, *Clean Code* (1st ed., 2008), ISBN 9780132350884; parent PR contains **48** new first-edition signals (`CC-001`–`CC-048`).
- New primary source: Robert C. Martin, *Clean Code: A Handbook of Agile Software Craftsmanship* (2nd ed., released 2025; book copyright © 2026), ebook ISBN **9780135398548**, print ISBN **9780135398579**. [Official publisher edition](https://www.pearson.com/en-us/subject-catalog/p/clean-code-a-handbook-of-agile-software-craftsmanship-2nd-edition/P200000013239/9780135398579).
- The supplied EPUB's internal metadata identifies **Robert C. Martin**, `Clean Code`, 2026 copyright, ISBN 9780135398548, and its navigable contents contain **37 numbered chapters in four parts**, plus an appendix.
- Printed-page locators below come from EPUB page markers; they are not file/reader position counters. The source EPUB is **not** committed to GitHub. Signal narratives are original paraphrases.

## Substantively reviewed new findings (batch 1)

| Source in second edition | Editorial decision | Distinguishing diagnostic mechanism |
| --- | --- | --- |
| Ch. 19 LSP Taxi Aggregator, pp. 352–354 | **Re-audited `CC-049`, narrowed** | One provider of a legitimate shared REST protocol deviates from the agreed field semantics; the inherited Square/Rectangle contract case remains with `RG-CS-007` in PR #30 |
| Ch. 19 ISP, pp. 354–356 | **New `CC-050`** | A client suffers actual change/build/test coupling from **unused interface members**; not just a large interface |
| Ch. 20 ADP, pp. 373–378 | **New `CC-051`** | A cross-component dependency **cycle** impedes independently managed packages, distinct from illegal private imports (`AR-018`) |
| Ch. 20 CCP, pp. 370–371 | **New `CC-052`** | Recurring same-reason changes force lockstep **component releases**; distinct from generic source-level shotgun surgery |
| Ch. 20 CRP, pp. 371–373 | **New `CC-053`** | Consumers adopt **unrelated component dependencies** through mismatched reuse/release grouping; distinct from `DE-011`'s raw transitive-size concern |
| Ch. 26 Clean Boundaries, pp. 461–474; Ch. 27 Dependency Rule, pp. 476–480 | **New `CC-054`** | Independent core policy depends on outer-layer **framework/transport/persistence types**, distinct from `CC-031` vendor leakage and `CC-035` runtime wiring |
| Ch. 17 Programming by Prompt, pp. 319–328 | **New `CC-055`** | AI-produced implementation and tests follow the **same unverified contract assumption**; this common-mode-oracle warning is an explicit **editorial inference** from the author's prompt/specification discussion |
| Ch. 32 Mutation Testing, Semantic Stability, pp. 529–531 | **New `CC-056`** | A meaningful behavioral mutation **survives despite existing tests exercising the critical code**; distinct from `TE-015` metric manipulation and `TE-007` missing coverage tooling |
| Ch. 20 SDP, pp. 378–383 | **New `CC-057`** | A stable, widely depended-on component constrains a volatile implementation; not just a cycle or a layer violation |
| Ch. 28 Harm to Function, pp. 497–500 | **New `CC-058`** | Reused control flag reaches still-executable retired behavior in supported mixed versions; not ordinary unused code |

The original batch of ten candidates is **literature-derived**, **not a report of observed incidents**. They retain conditional detection, falsification checks, scoped remedies, and exceptions. These are context-sensitive prompts for reviewers, not categorical design commandments. **Resolved source-level overlap:** `CC-049` initially resembled PR #30's `RG-CS-007` on mutable Square/Rectangle behavior. The final `CC-049` is limited to the taxi-aggregator case: a provider breaks an otherwise legitimate shared service protocol, and the consumer inherits provider-specific workarounds. `RG-CS-007` already covers invalid inherited substitutability in Square/Rectangle. The two remain independently reviewable for possible additional consolidation. Cross-check overlapping open [PR #30](https://github.com/KiT-Maverik/iron-bro/pull/30) before any future near-duplicate addition.

## New source-supported findings from sequential batches

| Chapter source | ID | Mechanism and distinction |
| --- | --- | --- |
| Ch. 9 — independently specified tax expectations, pp. 199–204 | **New `CC-059`** | Test oracle directly reuses production calculation or mutable rule table; narrower than general `TE-011` implementation-coupled assertions and not AI-authorship-specific like `CC-055` |
| Ch. 20 — Reuse/Release Equivalence Principle, pp. 369–370 | **New `CC-060`** | Independent consumers cannot reliably select or retain a stable release of a reusable component; contrasts with `DE-009` for consumer-side resolution/lockfile faults |
| Ch. 20 — Stable Abstractions Principle and Zone of Pain, pp. 383–387 | **New `CC-061`** | Concrete, *genuinely volatile* shared producer forces downstream change propagation; distinct from wrong-way dependency imports in `CC-057`. Widely used *nonvolatile* concrete utilities are excluded |
| Ch. 22 — 2025 Update: async React Native/Skia resource cleanup, pp. 440–441 | **New `CC-062`** | Independently scheduled lifecycle owners can both dispose a single native resource or use it after teardown; narrower than generic `CC-016` shared-state races or `CC-040` blocked shutdown |

**All sixteen new second-edition signal files (`CC-049`–`CC-064`) remain candidate review cues, not verified incident reports**. The initial selective group has now been source-revisited across its full chapters, and later additions have been checked in their book order. Their relative diagnostic scope is summarized below and in the final cross-catalog checks.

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

### Chapter 7 — Clean Functions (pp. 137–158): complete

**Primary source:** supplied EPUB `OEBPS/xhtml/ch07.xhtml`, including the original and extracted Go Video Store functions, `RentalType` factory/switch, the `TurnstileFSM` example, orientation/cross-product steps and `sigma`/file-scoped purity examples.

**Decision:** 0 new; enrich `CC-019`, `CC-045`, `CC-022`, `AR-005` and `CC-018` with separate chapter-specific second-edition publications.

| Section | Decision and justification |
| --- | --- |
| Small! / Well-Written Prose (pp. 138–139) | **Covered `RG-CS-001` (PR #30), `AR-005`, `CC-022`**: small, well-named operations support understanding; author expressly admits over-extraction can be worse, so no 4/12-line maximum |
| One Level of Abstraction per Function (pp. 139–140) | **Enrich `CC-019`**: original rental statement interleaves reporting, pricing branches, state updates and formatting; check actual lost conceptual boundary |
| Reading Code from Top to Bottom / Stepdown Rule (pp. 140–142) | **Enrich `CC-019`, `CC-045`**: high-level report first, distinct implementations next; not a mandatory physical function ordering |
| Entanglement (p. 142) | **Enrich `CC-045` exceptions**: acknowledges Ousterhout's concern that extracting entangled helpers can increase navigation |
| Switch Statements (pp. 142–144) | **Enrich `RG-CS-008` in PR #30**: repeated type-dependent behavior is a change hazard; a single concrete factory switch is an allowed exception |
| Clean Functions: A Deeper Look / Contextual (pp. 144–145) | **Enrich `AR-005`**: public interface vs private implementation defines context; module/class count or language syntax not sufficient evidence |
| Nameable / Descriptive / Convenient (pp. 145–148) | **Enrich `CC-022`**: name must communicate behavior at a useful abstraction; short global vocabulary vs more descriptive private names is a heuristic, not formula |
| Insulated (pp. 148–151) | **Enrich `AR-005`, `RG-CS-004` (PR #30)**: turnstile event/action boundaries limit coupling; >3 parameters triggers investigation, not an error by count |
| Homogenous (pp. 151–153) | **Enrich `CC-019`**: geometric orientation's cross-product and classification steps illustrate nested abstractions; avoid pointless wrappers |
| Pure / Partial Purity (pp. 153–156) | **Enrich `CC-018`**: purity is externally observable at the relevant contract boundary, even with hidden internal mutations; only externally consequential order dependence is an issue |
| Conclusion (pp. 157–158) | **Already covered**; author summary does not yield an independent review failure |

### Chapter 8 — Function Heuristics (pp. 159–184): complete

**Primary source:** supplied EPUB `OEBPS/xhtml/ch08.xhtml`, including function-argument language examples (Java, Go, C#, Clojure, Ruby), CQS `set` and `pop`, C++ exception-safety discussion, `error.h` vs Java/Go error types, FitNesse repeated snippets, building traversal/feature computation, and side-effect encapsulation with `LineCounter`.

**Decision:** 0 new; enrich `CC-003`, `CC-046`, `CC-018`, `CC-029`, `CC-016`, `AR-015`, and in PR #30 `RG-CS-004`, `RG-CS-014`, `RG-RT-018`, `RG-RT-013`.

| Section | Decision and justification |
| --- | --- |
| Function Arguments / Variadic Arguments / More Than Three? / Keyword Arguments (pp. 159–161) | **Enrich `RG-CS-004`**; no arbitrary three-argument limit. Variadic and named parameters can be clearer than introducing a hidden dependency or giant options object |
| Flag Arguments (pp. 161–162) | **Enrich `RG-CS-004`**; name separate operations when a boolean obscures divergent behavior; explicit, conventional binary setters are a documented exception |
| Output Arguments / Error Codes (pp. 162–164) | **Enrich `CC-003`**; hidden output mutation is the failure, not idiomatic multiple return values or typed `(value,error)` outcomes |
| Command Query Separation (pp. 164–165) | **Enrich `RG-RT-018` / `CC-029`**; confusing `if(set(...))` can hide mutation; atomic pop is a legitimate exception, and exception safety may change the design decision |
| Prefer Exceptions to Returning Error Codes / Caveat Emptor (pp. 165–167) | **Covered `CC-029`, `CC-030` and `RG-RT-013`**. Exception-first is an author preference; Go/Result-style explicit errors are not universally bad |
| Extract Try/Catch Blocks / Error Handling Is One Thing (pp. 167–168) | **Enrich `RG-RT-013`**, map to `AR-005`; separate failure orchestration from normal logic only where it clarifies and preserves resource/error behavior; reject a compulsory first-line `try` lint rule |
| Dependency Magnet of Error Codes (pp. 168–169) | **Enrich `CC-046`**; C header rebuild fan-out differs materially from Java enum and Go error interfaces. Check actual build/consumer cost |
| DRY / Simple Repeated Code / Similar Code (pp. 169–174) | **Enrich `RG-CS-014`**. Assess duplicated rule length, number of copies, co-change risk and comprehensibility; tiny repetition may be better than extracting |
| Loop Duplication (pp. 174–176) | **Enrich `RG-CS-014`**: duplicated building traversal across many feature calculators can be consolidated through a common owner and callback/strategy/template method if all variants share the same traversal |
| Accidental versus Essential Duplication (pp. 176–177) | **Enrich `RG-CS-014`, `AR-015`**: visually similar rules belonging to independent actors should **not** be consolidated. Different change drivers are a first-class false-positive guardrail |
| Side Effects / We Are Bad at This (pp. 177–178) | **Enrich `CC-018`**: externally visible mutation can create temporal ordering through resource acquisition/release; actual call contracts, not mutation itself, define the finding |
| Functional Languages / Object-Oriented Languages (pp. 178–181) | **Enrich `CC-018`, `CC-016`**: functional style does not eliminate all effects; OO can encapsulate effects, but mutable static fields may still race across threads |
| Structured Programming / Sequence / Selection / Iteration (pp. 181–183) | **Already covered by `RG-RT-013` and `CC-019`**: control-flow reasoning is relevant; no separate signal penalizing every `goto` or harmless nested statement |
| This Is Too Much to Constantly Keep in Mind / Conclusion (pp. 183–184) | **Covered `CC-037`**; progressive cleanup with repeated relevant tests is a method, not an independently diagnosed code smell |

### Chapter 9 — The Clean Method (pp. 185–210): complete

**Primary source:** supplied EPUB `OEBPS/xhtml/ch09.xhtml`, full Bobolia tax-calculator development, tests, refactorings, rate-table transitions and diagrams discussed in the text.

**Decision:** **1 new, `CC-059`**, *Test Oracle Reuses the Production Decision Logic* (pp. 199–204). Existing `CC-037`, `CC-035`, `CC-054`, `AR-005`, `TE-011`, `TE-003` and `AR-015` enriched with separate second-edition citations where the source applies.

| Section and example | Decision and justification |
| --- | --- |
| The Clean Method / Make It Right (pp. 185–188) | **Enrich `CC-037`**: incremental clean-and-retest/refactor cycle; fast trustworthy tests are a prerequisite for higher-risk structural change, not a universal timer/commit-size threshold |
| Example: Bobolia tax calculator and income floor (pp. 188–191) | **Covered `CC-006`, `TE-017`**: explicit tax bracket boundaries, positive/negative tax and minimum-after-tax constraints; no broad duplicate boundary-testing signal |
| Bobolia return-builder / badbob scenarios (pp. 191–197) | **Enrich `TE-003`**: fixture builders remove unrelated setup churn but leave scenario-specific inputs and outcomes clear. Pricing/tax/demerit change drivers support `AR-005` |
| Generic data-driven tax rate brackets / oracle separation (pp. 197–204) | **New `CC-059`**: a test must not compute the *expected* tax amount by the same mutable `tax_brackets` table it purports to verify; independently specified values detect common-mode rule errors. **`TE-011`** (test tied to private structure) and **`CC-055`** (shared unverified *AI* contract interpretation) are distinct; general missing tests are **`CC-023`** |
| Negative-tax mistake and corrections (pp. 197–198) | **Covered `CC-006`, `CC-024`**: even test-first code can have logic bugs; no slogan treating TDD as proof of correctness |
| Considering the Design and Architecture (pp. 205–209) | **Enrich `AR-005`, `CC-035`, `CC-054`**: separate business tax and demerit policy responsibilities; `main` supplies strategies; arrows cross the core boundary inward. No mandatory nominal interfaces for Python duck typing |
| Conclusion (p. 210) | **Covered**: architecture/test evolution summarizing existing signals, no second new failure mechanism |

**Deduplication decision for `CC-059`:** A test can be independent of private *calls* (`TE-011`) yet still use the production rate table as the expected-value oracle. Conversely, a human-authored test can share the same oracle logic without any AI-generation condition (`CC-055`), so the rule applies to a different set of repositories. This narrow shared-business-rule mechanism warrants a standalone signal. **Exceptions:** independently approved golden data, shared stable types/input factories, protocol schemas, property tests and trusted reference implementations.

### Chapter 10 — One Thing (pp. 211–240): complete

**Primary source:** supplied EPUB `OEBPS/xhtml/ch10.xhtml`, including the Go Video Store rewrite, Java quadratic-formula simplification and Clojure variable-closure alternative, and a note about more idiomatic Go refactoring.

**Decision:** 0 new; enrich existing `AR-005`, `AR-009`, `CC-045`, `CC-028`, `CC-037`, `TE-011`, `TE-003` and, in PR #30, `RG-CS-001`, `RG-CS-008`, `RG-RT-001`.

| Section | Decision and justification |
| --- | --- |
| One Thing / Extract Method Refactoring (pp. 211–214) | **Enrich `AR-009` and `RG-RT-001`**; "meaningful extraction" excludes a one-line wrapper whose name merely restates code, while a named domain step can be useful |
| This Shouldn't Be Controversial / 1. Drowning / 2. Small Functions Don't Obscure Intent (pp. 214–216) | **Covered `AR-005`, `CC-022`, `CC-045`**: grouping meaningful operations inside contexts can improve navigation, but function proliferation is not inherently good |
| 3. Performance (p. 216) | **Not a new signal**: author discusses inlining and measurement in constrained workloads; no claim that function calls are *always* free, nor a blanket prohibition on extraction in performance-critical paths |
| 4. Bouncing Around / 5. Entanglement (pp. 216–217) | **Enrich `CC-045`, `AR-009`, `RG-RT-001`**: relative locality matters; severely entangled helpers may warrant inlining |
| What Are Large Functions Anyway? (pp. 217–235) | **Enrich `RG-CS-001`, `AR-005`, `CC-037`**: extract workflow steps; regroup ownership when local state blocks meaningful extraction. **Concurrently** avoid promoting local scratch variables to shared static mutable state without reviewing lifetime/thread safety (`CC-016`) |
| Video Store fragile formatted-output tests (pp. 222–225) | **Enrich `TE-011`, `TE-003`**: check computations at their actual contract level and separately test presentation output where the presentation itself is intentional behavior |
| Video Store type/dispatch refactor (pp. 228–235) | **Enrich `CC-028`, `RG-CS-008`**: rental-type policy belongs to rental context rather than fixed film metadata; repeated switches can reveal a required variation boundary |
| Extraction and Classes (pp. 235–239) | **Covered `AR-005`, `CC-016`, `AR-009`**: stateful class context may replace many passed locals, but static state can race; Clojure lexical scoping is a separate valid approach |
| Conclusion (pp. 239–240) | **Enrich `AR-009`, `RG-RT-001`**: after extraction uncovers true structure, **strategic inlining** can improve readability. "Extract till you drop" is an exploration method, not a permanent lint rule |

### Chapter 11 — Be Polite (pp. 241–248): complete

**Primary source:** supplied EPUB `OEBPS/xhtml/ch11.xhtml`; chapter revisits Go `makeStatement` and the 30-line original in depth.

**Decision:** 0 new; existing `CC-019`, `CC-045` already enriched with chapter-specific references. Other content maps to `AR-005` and `CC-022`.

| Section | Decision and justification |
| --- | --- |
| Be Polite (pp. 241–243) | **Enrich `CC-019`**: public operations should communicate their policy level without requiring immediate descent into unrelated implementation detail; ordinary encapsulation already covers this |
| Newspaper Metaphor (pp. 243–244) | **Enrich `CC-045`**: top-level intent first, details afterward in a coherent module; author explicitly notes Clojure-style languages may invert textual order |
| Be Polite (pp. 244–245) | **Covered `CC-022` and `CC-045`**: recognizable operation names and discoverable owned helpers prevent reader navigation cost |
| Stepdown Rule: Once Again (p. 246) | **Enrich `CC-019`**: descend abstraction levels where it meaningfully helps; no compiler-checkable requirement of exactly one level |
| Abstraction Roller Coaster (p. 246) | **Enrich `CC-019`**: original report mixes zeroing totals, formatting, loops and pricing; check a real disrupted domain narrative |
| This Is How We Write, but Not How We Want to Read (pp. 247–248) | **Covered `CC-037`**: refactor after getting code to work; author explicitly refuses dogmatic application |
| **Overall verdict** | No new independent failure mechanism beyond `CC-019`, `CC-045`, `AR-005`, `CC-037` |

### Chapter 12 — Objects and Data Structures (pp. 249–266): complete

**Primary source:** user-supplied second-edition EPUB `OEBPS/xhtml/ch12.xhtml`, including procedural and polymorphic Shapes, Point/Vehicle interfaces, Demeter/Trainwreck scratch-file examples, DTOs, ORMs and render/rotate switches. **Decision:** 0 new signals. Enriched existing `CC-028` and `CC-027` in PR #39; enriched `RG-CS-015`, `RG-CS-022` and `RG-CS-008` in PR #30. All cited by new, chapter/page-specific second-edition `supportingPublications`.

| Source section | Catalog decision and diagnostic boundary |
| --- | --- |
| What Is an Object? (p. 250) | **Already covered `CC-028` / `RG-CS-015`:** objects bundle behavior and hide private representation; exposed DTOs are a deliberately different design, not deficient objects |
| Data Abstraction (pp. 251–252) | **Enrich `RG-CS-015`** with Point cartesian/polar and Vehicle percentage vs gallon representation. A getter/setter pair alone does not conceal representation or establish a useful invariant |
| Data/Object Antisymmetry (pp. 252–255) | **Enrich `CC-028`:** procedural shapes ease adding operations; polymorphic shapes ease adding variants. Neither is universally superior; actual supported change direction controls the finding |
| The Law of Demeter (p. 255) | **Enrich `RG-CS-022`:** inspect a behavior-bearing object's contract and transitive knowledge, not literal dot count |
| Trainwrecks (p. 255) | **Enrich `RG-CS-022`:** chain `context.options.scratchDir` is a coupling clue if those are opaque objects; a structured public data graph or fluent/query API may be legitimate |
| Hybrids (p. 256) | **Already covered `RG-CS-015`, `RG-CS-019`, `CC-027`:** externally computed domain rules and fully exposed mutable state can combine both downsides; do not condemn intentional functional records |
| Hiding Structure (p. 257) | **Enrich `RG-CS-022`:** caller may ask owner to create a scratch-file stream rather than know its internal path; avoid the opposite extreme of one pass-through facade method per property |
| Data Transfer Objects (p. 258) | **Enrich `RG-CS-015`, `CC-027` exceptions:** a DTO or transport payload is purposefully data-forward; no mandatory behavior or private accessors |
| The Object/Relational Impedance Mismatch (p. 258) | **Enrich `CC-027` exceptions:** ORM row mapping is a transport/storage concern; only conflicting persistence/domain change drivers create this signal |
| Using Objects and Data Structures (p. 259) | **Enrich `CC-028`:** shelter the more volatile of data structure vs behavior behind the stable interface, based on real extension needs |
| Switch Statements (pp. 260–262) | **Enrich `RG-CS-008`:** shapes repeatedly dispatched by type across render, erase, rotate and scale make new variant additions fragile |
| The OO Solution (pp. 262–264) | **Covered `CC-028`, `RG-CS-008`:** behavior per subtype can separate deployable variants but isn't mandated for stable record-oriented workloads |
| Not So Fast, Johnson (p. 264) | **Explicit false-positive guardrail:** adding a new operation to polymorphic shape classes may require more edits than adding one procedural operation |
| The OO/Procedural Trade-off (pp. 264–265) | **Enrich `RG-CS-008` exceptions:** the author prefers a peripheral factory for type selection, but accepts procedural switches where adding operations dominates |
| But What About Performance? (p. 265) | **Not a new signal:** dispatch-performance trade-off can matter at measured hot spots; no rule to replace every interface dispatch |
| Conclusion (pp. 265–266) | **Covered:** deliberate mixed OO/procedural choices, depending on change axis; don't report both `CC-028` and `RG-CS-008` for the same change fan-out |

### Chapter 13 — Clean Classes (pp. 267–288): complete

**Primary source:** `OEBPS/xhtml/ch13.xhtml`; chapter authored by **Jeff Langr** in the second edition. Reviewed the library HoldingService/Holding, patron/branch, `isLate`, fine calculation, `LateStrategy`, `MaterialType`, tests and the AI discussion. **Decision:** 0 new. Enriched `AR-005`, `AR-009`, `TE-006`, `CC-055`, `TE-011` in PR #39; `RG-CS-019`, `RG-CS-002`, `RG-CS-008` in PR #30.

| Source section | Catalog decision and diagnostic boundary |
| --- | --- |
| Classes and Modules versus Files (p. 267) | **Covered `AR-004`, `AR-005`:** one class/module per file is a preference with explicit exceptions for closely related small types; not a universal error |
| What Should a Class Contain? (p. 268) | **Covered `AR-005` / `RG-CS-002`:** both monolithic classes and extreme one-method-per-class fragmentation can add costs |
| Characterizing Class Design (p. 269) | **Not a new signal:** judge classes against real change cost and defect risk, not aesthetic purity |
| Heuristics and Characteristics (pp. 269–271) | **Enrich `AR-009`:** SOLID, design rules and smells are overlapping diagnostic perspectives, not a mechanical scorecard |
| When Is a Class Too Large? (pp. 271–273) | **Enrich `RG-CS-002`, `AR-005`:** even few public HoldingService methods may hide independent policy changes; assess source internals and callers |
| Policies in Code (pp. 273–274) | **Enrich `AR-005`:** policies for checkout duration, check-in and due dates can change independently; don't split speculation-only cases |
| Where Reasons to Change Hide (pp. 274–275) | **Enrich `RG-CS-002`:** lateness condition buried inside `checkIn` is a domain-policy change driver invisible in public method counts |
| Fixing the Problem (pp. 275–277) | **Enrich `RG-CS-019`:** move `isLate` toward the actual Holding policy owner; meaningful predicate extraction precedes move |
| An Overly Open Implementation (pp. 277–278) | **Enrich `RG-CS-019`, `RG-CS-008`:** fine algorithm asks Material for type and policy, then switches; identify distinct owners for schemes and rates |
| Should We Do Anything Now? / What About Now? (pp. 278–282) | **Enrich `AR-009`, `RG-CS-002`:** delay speculative restructuring until supported new game/puzzle fine scheme requires variation; Strategy now has a demonstrated purpose |
| Closed, Cohesive, Single-Responsibility Classes (pp. 282–284) | **Covered `CC-028` / `AR-005`:** new fine schemes add implementations, but `MaterialType` still needs a new enum case: do not overclaim perfect OCP |
| When Policies Change (p. 284) | **Enrich `AR-005`:** distinguish policy orchestration from its independent implementation details where doing so lowers change cost |
| Is This Overengineering? (pp. 284–285) | **Enrich `AR-009`:** small classes can help, but one class per controller route or every conditional is not universally required |
| Simpler Testing (pp. 285–286) | **Enrich `TE-006`, `TE-011`:** test independently meaningful public policy objects directly; avoid exposing private internals merely for unit test access |
| Enter AI (p. 286) | **Enrich `CC-055`:** small class-level contracts and supplied examples help AI-assisted implementation; no evidence that AI authorship is automatically a code smell |
| It Will Be Wrong (pp. 286–287) | **Enrich `CC-055`:** *vet AI-generated tests against the provided examples* before treating green tests as proof; the author's approximate numerical forecast for AI defects is not presented as measured Iron Bro evidence |

**Source-fidelity caveat:** An illustrative `MaterialType` delegation uses a different `calculateFine` argument shape from the displayed single-parameter `LateStrategy` interface. It is not copied into signals as an executable example or treated as a new catalog finding.

### Chapter 14 — Testing Disciplines (pp. 289–302): complete

**Primary source:** `OEBPS/xhtml/ch14.xhtml`, including timer test and mocked clock, TDD three laws, Kent Beck's TCR, John Ousterhout's Small Bundles, trusted fast tests, difficult-to-automate boundaries, the Humble Object pattern, framework isolation, test maintenance. **Decision:** 0 new. Enriched `CC-037`, `CC-023`, `TE-003`, `TE-006` in PR #39.

| Source section | Catalog decision and diagnostic boundary |
| --- | --- |
| Intro / timer example (pp. 289–291) | **Covered `CC-034`, `TE-006`:** discardable manual observation gives poor regression protection; controllable time/command boundary can support deterministic tests |
| Discipline 1: TDD / Three Laws / First, Second, Third Law (pp. 291–292) | **Enrich `CC-037`:** tight test-code/production cycles build feedback, but failure to use TDD by name is not a separate code defect |
| Discipline 2: Test && Commit || Revert (TCR) (p. 292) | **Enrich `CC-037` exceptions:** alternative tested-development discipline, not a general requirement to auto-revert failed code |
| Discipline 3: Small Bundles (p. 293) | **Enrich `CC-037` exceptions:** code-first, test-first or interleaved development can all be valid if small coherent batches have meaningful passing tests |
| Design (pp. 293–294) | **Not promoted:** strategic architecture and local test cycles serve different concerns, neither makes other one unnecessary |
| Discipline / Tedious, Boring, and Slow (p. 294) | **Covered `CC-037` / `CI-001`:** only real feedback or verification gaps warrant findings, not arbitrary seconds per cycle |
| Debugging / Documentation / Reliability / Design (pp. 294–296) | **Covered `CC-023`, `TE-006`:** tests aid discovery, contract documentation, reliability and testable design without implying a numeric coverage guarantee |
| Reprise / The Angel and the Devil / Muzzling the Devil (pp. 296–298) | **Enrich `CC-037`:** a credible fast regression suite makes safe refactoring possible; no finding for a developer's subjective fear alone |
| Complications and Loopholes (pp. 298–299) | **Enrich `TE-006`, `CC-023` exceptions:** hardware, GUIs, third-party Swing and subjective output may be expensive to automate; keep complex policy outside these boundaries when valuable. The book's strong “impossible” wording is **source-specific**, not a claim that modern GUI/browser testing is impossible |
| Costs and Repercussions / Keeping Tests Clean (pp. 299–301) | **Enrich `TE-003`:** messy, highly coupled tests become costly and may be discarded. Diagnose observable test-navigation/coupling costs, not a demand that all tests have identical style |
| Tests Enable the -ilities (pp. 301–302) | **Enrich `CC-023`:** useful regression protection sustains maintainability; no blanket 100% coverage/line-count threshold |

### Chapter 15 — Clean Tests (pp. 303–312): complete

**Primary source:** `OEBPS/xhtml/ch15.xhtml`, FitNesse XML serialization tests, AAA rewrite, test-specific DSL helpers, environment-controller character state, dual production/testing performance standards, Single Act and F.I.R.S.T. **Decision:** 0 new. Enriched `TE-003`, `TE-002`, `TE-020`, `TE-011`, `CC-034` in PR #39.

| Source section | Catalog decision and diagnostic boundary |
| --- | --- |
| Intro / FitNesse XML before-and-after examples (pp. 303–306) | **Enrich `TE-003`:** irrelevant request parsing, scaffolding and response casting obscure tested behavior; compact AAA helpers may improve intent without changing guarantee |
| Domain-Specific Testing Language (p. 306) | **Enrich `TE-003`:** reusable test-oriented API emerges from real common scenarios; no requirement to create a generic testing framework |
| Composed Assertions (p. 307) | **Covered `TE-002`, `TE-003`:** scenario-language assertions should preserve clear, independently justified expected results |
| Composed Test Results (pp. 307–309) | **Covered `TE-003`, `CC-034`:** compressed state representation is helpful if its alphabet/order is documented; opaque magic strings can instead create an assertion-oracle failure |
| Dual Standard (p. 309) | **Explicit exception:** test helper performance allocations may differ safely from production's real-time budget; no automatic requirement to optimize test-only string concatenation |
| The Single Assert Rule (p. 309) | **Enrich `TE-002`:** the author explicitly says multiple assertions can validate **one logical fact**; never promote “more than one assert” by itself |
| The Single Act Rule (p. 309) | **Enrich `TE-002`:** the actual unit-test concern is mixing independent `act→assert` cycles or unrelated actions; end-to-end workflows may intentionally be multi-step |
| F.I.R.S.T. / Fast (p. 310) | **Covered `CI-001`, `TE-002`:** measure actual feedback and avoidable setup cost, not an unqualified per-test millisecond limit |
| Isolated / Repeatable (p. 310) | **Enrich `TE-020`:** test-order dependence and unreset shared state harm trust; separately diagnose external environment repeatability |
| Self-Validating (p. 310) | **Enrich `CC-034`:** a deterministic test needs machine-readable pass/fail, not manual log/file comparison; subjective visual judgment is a counterexample |
| Timely (p. 311) | **Covered `CC-023`, `TE-008`:** late tests can cause design coupling, but test-first methodology is not a universally reportable rule |
| Test Design / Conclusion (pp. 311–312) | **Enrich `TE-011`:** changing one production signature should not require hundreds of test implementation changes absent an intentionally changed public contract |

### Chapter 16 — Acceptance Testing (pp. 313–316): complete

**Primary source:** `OEBPS/xhtml/ch16.xhtml`, including BA/QA authoring, FitNesse-style tables, Given/When/Then, executable acceptance examples, definition of done and continuous build. **Decision:** 0 new. Enriched `CC-023`, `CC-055`, `TE-017` in PR #39.

| Source section | Catalog decision and diagnostic boundary |
| --- | --- |
| Introduction (p. 313) | **Covered `CC-023`:** release QA tests are practical requirements, but a formal departmental sign-off procedure isn't itself evidence of defective source code |
| The Acceptance Testing Discipline (pp. 313–314) | **Enrich `CC-055`:** acceptance examples reviewed by business stakeholders can provide a **separate oracle** from an AI implementation and its generated assertions; no mandatory tool, file format or job title |
| The Discipline (pp. 314–315) | **Enrich `TE-017`, `CC-023`:** BA happy-path and QA negative-path examples define supported feature behavior. Confirm a particular consequential scenario is untested, not merely the absence of BA-authored Gherkin |
| The Continuous Build (p. 316) | **Covered `CC-001`, `CC-002`, `CC-023`, `CI-001`:** acceptance tests should be part of appropriate automated regression gates; not a blanket mandate that every expensive end-to-end test run on every short-lived draft commit |
| Conclusion (p. 316) | **Not a new code signal:** cross-role collaboration and specification process; report concrete contract, automation or verification gaps using already scoped signals |

**Batch 12–16 conclusion:** 0 new independent signal IDs. Fourteen existing signals were substantively enriched on stacked PR #39 and five existing Refactoring.Guru signals on their owning PR #30, preserving original attribution, metadata and previous publications. Chapter 13's AI-test review requirement reinforces `CC-055` rather than creating an overlapping new signal. Chapter 15's clarification of the Single Assert vs Single Act distinction directly improves `TE-002` false-positive prevention.

### Chapter 17 — AIs, LLMs, and God Knows What (pp. 317–328): complete

**Source:** supplied second-edition EPUB `OEBPS/xhtml/ch17.xhtml`, the original generated Clojure Markov walker, revised prompt/re-generated code, and the author's formalized specification plus generated Speclj tests.

**Decision:** 0 new; enriched existing `CC-055` and `CC-037` with edition-specific citations and source fidelity qualifications.

| Section / passage | Decision and false-positive boundary |
| --- | --- |
| Historical compiler/abstraction introductions (pp. 317–319) | **Not promoted.** Predictions about AI adoption and the future of programmer productivity are the author's perspective, not observable source-code defects |
| Programming by Prompt / original Markov prompt (pp. 319–321) | **`CC-055`**: undefined sentence/word/subsequence/punctuation semantics create a materially ambiguous contract; locate a *specific* unresolved behavior rather than reporting any prose prompt |
| First model output and symptom-fixing prompt (pp. 320–324) | **`CC-037`**: one whitespace fix regenerates the implementation and changes end-of-sentence and case handling. Compare behavior and independent regression checks across revisions |
| Infancy / need for formalized specifications (p. 324) | **`CC-055`, `CC-023`**: independently expressed behavior is a better oracle than agreement with model-generated code; a specific unsupported assumption is needed for a signal |
| A SWAG / formal definitions and BDD scenarios (pp. 324–327) | **`CC-055`**: the later example generates tests from scenarios that **fail** (not a false claim that they pass). The proposal for future precise prompt languages is speculative, not a mandatory Iron Bro implementation requirement |
| Conclusion (pp. 327–328) | **Not promoted.** No universal prohibition on AI programming; model, tooling and process characteristics alone do not prove a code defect |

**Important source qualification:** The common-mode risk of *generated code and tests agreeing on a mistaken interpretation* remains an **Iron Bro editorial inference** supported jointly by Ch. 2, Ch. 13 and Ch. 17. Chapter 17's final tests fail visibly. The direct, source-demonstrated mechanism is ambiguous prompted behavior and regeneration drift.

### Chapter 18 — Simple Design (pp. 331–340): complete

**Source:** `OEBPS/xhtml/ch18.xhtml`, Kent Beck's four-rule framing and the sections on coverage, expression, duplication and size.

**Decision:** 0 new; enriched `AR-009`, `TE-006`, `CC-023`, `AR-015`. Refactoring.Guru `RG-CS-018` and `RG-CS-014` enriched on PR #30.

| Section | Decision and false-positive boundary |
| --- | --- |
| YAGNI (pp. 332–333) | **`AR-009`, `RG-CS-018`**: ask whether an unneeded abstraction has present cost and whether deferring it would materially hurt supported evolution. One implementation behind a credible port is not automatically overengineering |
| Covered by Tests (p. 333) | **`CC-023` / `TE-006`**: test coverage is a valuable feedback mechanism, not proof that every covered line checks a contract |
| An Asymptotic Goal (pp. 333–334) | **`CC-023` exception:** the author's 100% line/branch target is acknowledged as potentially impractical, **not** an Iron Bro hard gate |
| Design? (pp. 334–335) | **`TE-006`**: independently testable meaningful behavior may reveal better decoupling. Do not export private implementation solely to improve a metric |
| Maximize Expression (pp. 335–336) | **Covered `CC-022`, `CC-019`:** intention-revealing expressions and clear concept boundaries; not a minimum-name-length rule |
| The Underlying Abstraction (p. 336) | **Covered `CC-019`, `CC-045`:** readable conceptual layers should be traceable; avoid needless one-line forwarding wrappers |
| Tests: The Other Half of the Problem (pp. 336–337) | **Covered `CC-023`, `CC-034`:** tests express supported use cases and contract examples, not only line execution |
| Minimize Duplication (pp. 337–338) | **`RG-CS-014`, `AR-015`**: consolidate actual shared policy when duplicate evolution creates inconsistency |
| Accidental Duplication (pp. 338–339) | **`RG-CS-014`, `AR-015` exceptions:** similar fragments belonging to independently changing actors may intentionally remain separate |
| Minimize Size / Simple Design (pp. 339–340) | **`AR-009`**: minimize entities after preserving required tests, expression and duplication boundaries; no simple lower-count-is-better rule |

### Chapter 19 — The SOLID Principles (pp. 341–362): complete

**Source:** `OEBPS/xhtml/ch19.xhtml`, SRP actors/Employee, OCP financial report, LSP Square/Rectangle plus Taxi Aggregator, ISP OPS clients and DIP/factory diagram.

**Decision:** 0 new. Existing `CC-049` and `CC-050` **re-audited**, with `CC-049` substantively narrowed; `AR-005`, `CC-054`, `CC-035` enriched; `RG-CS-002` enriched in PR #30.

| Section | Decision and false-positive boundary |
| --- | --- |
| SRP: The Single Responsibility Principle (pp. 341–343) | **`AR-005`**: a module is responsible to a change-driving actor; **SRP is not the one-function/one-method-per-class rule** |
| Accidental Duplication / Employee example (pp. 343–345) | **`AR-005`, `RG-CS-002`**: finance pay, HR hours and DBA persistence evolve for distinct actors; mixing concerns can cause policy collisions |
| Solutions / Higher Levels (pp. 345–347) | **`AR-005`, `CC-052`**: separated policies, facade/data variants and component-level closure are options; splitting always adds coordination overhead |
| OCP: The Open–Closed Principle (p. 347) | **`CC-028`, `CC-054`**: extend at evidence-backed variation points while containing expected changes; not a demand to create hierarchies everywhere |
| A Thought Experiment (pp. 347–350) | **`CC-054`**: financial reports in web/print forms should not force core calculations to know delivery code; reason about concrete dependency direction |
| Directional Control / Information Hiding / Conclusion (pp. 350–351) | **`CC-054`**: policy-owned interfaces can isolate implementation details; do not introduce duplicate adapters if no genuine supported boundary exists |
| LSP: The Liskov Substitution Principle (pp. 351–352) | **`RG-CS-007` (PR #30)** already includes mutable Square/Rectangle subtype-invariant failure. **Do not duplicate this mechanism in `CC-049`** |
| LSP and Design / Taxi Aggregator (pp. 352–354) | **`CC-049` re-scoped:** several otherwise interchangeable services promise the same REST semantics, but one uses `dest` instead of `destination`, contaminating shared dispatch logic with partner-specific branches. An explicit supported adapter is a valid response |
| ISP: The Interface Segregation Principle (pp. 354–355) | **`CC-050`**: the client using only op1 should not incur consequential coupling to unrelated op2/op3 changes; interface size alone is not sufficient evidence |
| ISP and Language / ISP and Design (pp. 355–356) | **`CC-050`**: static source includes, Java declarations and dynamic deployments propagate dependencies differently; verify real build/test/release impact |
| DIP: The Dependency Inversion Principle (pp. 356–358) | **`CC-054`**: high-level policy should not be coupled to volatile outer implementations across a justified design boundary |
| Stable Abstractions / Factories / Concrete Components (pp. 358–362) | **`CC-035`, `CC-054`**: a factory at composition time may bridge concrete construction; a handful of concrete dependencies is normal and not every `new` requires a factory |

**Deduplication correction completed:** `CC-049` was renamed **Protocol Implementation Breaks a Shared Client Contract**, source pages changed to Ch. 19 Taxi Aggregator pp. 352–354, and Detection/Remediation/Exceptions rewritten for legitimate multiprovider service contracts. `RG-CS-007` remains the existing home for invalid inheritance and Square/Rectangle. `CC-005` remains the more general single-API behavior gap; choose the most specific root cause once.

### Chapter 20 — Component Principles (pp. 363–388): complete

**Source:** `OEBPS/xhtml/ch20.xhtml`; full historical introduction, REP/CCP/CRP, ADP cycles, SDP stable dependencies, SAP and graph metrics including Zone of Pain/Zone of Uselessness.

**Decision: 2 new signals** (`CC-060` from REP, `CC-061` from SAP); existing `CC-051`, `CC-052`, `CC-053`, `CC-057` re-audited, with more precise detection/exception text where useful.

| Section | Decision and false-positive boundary |
| --- | --- |
| Components / A Brief History / Relocatability / Linkers (pp. 363–369) | **Not promoted:** component and linker history explains independent release, not a standalone review failure |
| Component Cohesion / Reuse-Release Equivalence (REP) (pp. 369–370) | **NEW `CC-060`**: independently consumed reusable components need a selectable, stable release identity; an unversioned mutable artifact can break compatibility and rollback. Distinct from **`DE-009`**, which diagnoses the consuming repository's dependency resolution/lockfile behavior |
| Common Closure Principle (CCP) / Similarity with SRP / Different Times? (pp. 370–371) | **`CC-052`**: repeated same-reason changes require lockstep changes across otherwise separately released components. One shared security patch or protocol migration is not proof |
| Common Reuse Principle (CRP) / Relation to ISP (pp. 371–373) | **`CC-053`, `CC-050`**: a consumer should not have to take unrelated dependencies/release changes merely to use one capability; tree-shaking and targeted exports may resolve the cost |
| Tension Diagram / In Summary… (pp. 372–373) | **Qualify `CC-052`, `CC-053`**: CCP vs CRP pull component boundaries in different directions. No unconditional instruction to split or consolidate all modules |
| Component Coupling / Acyclic Dependencies Principle (ADP) (pp. 373–375) | **`CC-051`**: a cycle across independently released components can obstruct build/release order. Internal files within one cohesive unit are not equivalent |
| Eliminating Dependency Cycles / Effect of a Cycle (pp. 374–376) | **`CC-051`**: the morning-after build-breakage example illustrates coordination cost; identify actual dependency edges and strongly connected component scope |
| Breaking the Cycle (pp. 376–377) | **`CC-051`**: extract a stable contract or invert an edge; don't introduce speculative interfaces where the release boundary is artificial |
| The Jitters / Top-Down Design (pp. 377–378) | **`CC-051` exceptions**: component dependency topology emerges and evolves during work, not a static top-down decomposition requirement |
| Stable Dependencies Principle (SDP) (pp. 378–379) | **`CC-057`**: a highly change-constrained component importing a deliberately volatile one can force coordination and unwanted stability |
| Stability / Stability Metrics (pp. 379–382) | **`CC-057`**, not a new numeric-threshold signal: incoming/outgoing edge counts are screening hints, not a substitute for real consumer change cost |
| Not All Components Should Be Stable / Abstract Components (pp. 382–383) | **`CC-057`**: volatile components are legitimate where intended; a stable component may need stable abstractions to preserve supported extension boundaries |
| Stable Abstractions Principle (SAP) (pp. 383–385) | **NEW `CC-061`**: a frequently changing concrete implementation with many independent dependents creates a different failure mode from one **stable consumer importing a volatile source** (`CC-057`) |
| Where Do We Put the High-Level Policy? / Measuring Abstraction (pp. 384–385) | **`CC-061` / `CC-054`**: protect justified policy with a stable contract, not a required abstract-class percentage |
| The Main Sequence / Zone of Pain (pp. 385–386) | **`CC-061`**: high-dependence, concrete, **volatile** components may be rigid. Explicit exception: a widely shared but *nonvolatile* string utility is entirely healthy |
| Zone of Uselessness (p. 386) | **Already covered `AR-009`, `RG-CS-018`**: abstract interfaces with no real consumers or implementation may add useless indirection |
| Main Sequence / Distance from the Main Sequence (pp. 386–387) | **Not promoted** as a metric-only defect. The author says these ratios are theoretical heuristics and need not be calculated for every project |
| Conclusion (pp. 387–388) | **Not a new signal:** judge stability and abstraction in actual context; no required instability score or chart shape |

**Component dedup map:** `CC-050` is at *consumer interface granularity*; `CC-053` is *effective component reuse/release dependency*; `CC-052` is *same-reason co-change across release units*; `CC-051` is *a cross-unit cycle*; `CC-057` is *dependency direction relative to stability*; `CC-061` is *a frequently changing concrete producer constrained by multiple consumers*; `CC-060` is *no stable published release identity for independently reusing consumers*. One reported problem may intersect several: select its primary actionable cause.

### Chapter 21 — Continuous Design (pp. 389–422): complete

**Source:** `OEBPS/xhtml/ch21.xhtml`; Jeff Langr's continuous-design four Cs, JavaScript pipelines, error-handling controller, checkout receipt and Czecher vocabulary persistence/refactoring examples. **Decision:** 0 new; enriched `AR-005`, `TE-006`, `CC-019`, `CC-023`, `TE-015`; existing Refactoring.Guru `RG-CS-001` enriched on PR #30.

| Section | Decision and false-positive boundary |
| --- | --- |
| Continuous Change / Continuous Design (pp. 389–392) | **Covered `CC-037`, `AR-005`**: ongoing refactoring and behavioral units support maintainability, not a new mandatory process signal |
| Sailing on the Four Cs (pp. 392–393) | **Clarity, Conciseness, Confirmability, Cohesion**: diagnostic framework, not a single reportable "unclean design" catch-all |
| Clarity / Editing Our Code / Quick Steps to Clarity (pp. 393–395) | **Covered `CC-022`, `CC-019`, `AR-005`**: domain names, cohesive helpers, removing explanatory-only comments; no maximum function length |
| Objections to Clarity / Declare Intent (pp. 395–397) | **`CC-019`**: a pipeline can reveal policy more clearly than nested procedural details; language familiarity matters |
| Keeping Pipelines Streamlined (pp. 397–398) | **Enrich `CC-019`**: named predicates reduce incidental complexity in a dense functional flow; not every inline lambda is wrong |
| Conciseness (pp. 398–403) | **Covered `AR-009`, `CC-022`**: shortest token count is *not* the goal; readability beats obfuscation |
| Code Duplication (pp. 403–405) | **Covered `RG-CS-014`**: repeated error-handling paths may obscure policy; extract only truly shared behavior, preserve error semantics |
| Conciseness Nits (pp. 405–406) | **Not promoted:** optional JS idioms, ternary punctuation and local stylistic preferences are not independently diagnosable failures |
| Confirmability / Fear Degrades Design (pp. 406–408) | **`CC-023`, `TE-006`**: risk-weighted regression tests enable safe change; no unsupported empirical claim that all unit tests run within seconds |
| Conflated Units Imply Tough Tests (pp. 408–410) | **`TE-006`, `RG-CS-001`**: checkout/receipt calculations coupled to external lookup and HTTP processing require unnecessary setup for policy tests |
| Small, Isolated Units Imply Simple Tests (pp. 410–416) | **Enrich `TE-006`**: extract meaningful receipt rules while preserving a small set of integration tests for full workflow |
| When Should We Ensure Confirmability? (pp. 416–417) | **`TE-015`, `CC-023`**: a coverage threshold can bias toward easy lines. A stated 75% target is **not** by itself evidence of metric gaming; find a concrete unprotected important decision |
| Cohesion / Czecher example (pp. 417–420) | **`AR-005`**: dictionary operations initially mix word definition policy with in-memory storage; a documented anticipated persistence change justifies a storage abstraction. A small MVP using an object initially is not a defect |
| When Else Do We Design? / Up-front Design (pp. 420–421) | **Covered `AR-009`**: sketches and constraints can help; no speculative architectural refactor solely for a prediction |
| Readying for Work / Starting Work / Doing Work (pp. 421–422) | **Covered `CC-037`, `CC-023`**: small behavior slices, executable examples and continuous cleanup are practices, not standalone code-review problems |

### Chapter 22 — Concurrency (pp. 423–442): complete

**Primary source:** user-uploaded second-edition EPUB, `OEBPS/xhtml/ch22.xhtml`, including all 26 core named concurrency subsections and the **2025 Update and Report from the Field** with five first-hand 2024–25 application examples. The chapter's named author is **Brett L. Schuchert**; Future Bob contributes remarks. Read the full example text, not just the update section headings.

**Decision:** **1 new `CC-062`** (*Overlapping Lifecycle Owners Can Dispose the Same Resource Twice*, pp. 440–441); **10 existing signals enriched** with second-edition `supportingPublications` and source-dependent diagnostic/false-positive details: `CC-016`, `CC-018`, `CC-038`, `CC-039`, `CC-040`, `CC-041`, `CC-042`, `CC-043`, `CC-044`, `TE-019`. An additional contextual Chapter 22 reference was added to `AR-005`. Distinguish correctness of shared-state invariants from test coverage, performance tuning, resource lifecycle, and global formatting preferences; report the primary cause once.

| Section / example | Decision and source-fidelity guardrail |
| --- | --- |
| Why Concurrency? (pp. 424–425) | **`CC-044`**: I/O-wait aggregation, responsiveness and separate independent work can justify concurrency. Do not require raw speedup when responsiveness/isolation is the actual goal |
| Myths and Misconceptions (pp. 425–426) | **`CC-044`**: concurrency may worsen performance and changes the structural design; not every additional thread is useful |
| Challenges: shared `getNextId` increment (p. 426) | **`CC-016`**: increment is not an indivisible shared update merely because the source line is short; show a feasible conflicting schedule |
| Concurrency Defense Principles / SRP (p. 427) | **`AR-005`**: isolate scheduling and synchronization from independently testable domain behavior, if mixing creates material cost |
| Limit the Scope of Data (p. 427) | **`CC-016`**: multiple writers create multiple locking obligations; use constrained ownership, encapsulation or atomic update |
| Use Copies of Data (p. 428) | **`CC-016` exceptions**: isolated immutable copies and owned merge paths can avoid locks; measure copying cost if material |
| Threads Should Be as Independent as Possible (p. 428) | **`CC-016` exceptions**: thread-local requests/shared-nothing design may remove a race entirely |
| Know Your Language and Library / Thread-Safe Collections (pp. 428–429) | **`CC-016`**: a thread-safe primitive or collection does **not** automatically make a multi-operation business invariant atomic. Prefer a suitable built-in operation rather than handwritten synchronization |
| Know Your Execution Models (p. 429) | **`CC-038`–`CC-041`**: distinguish bounded resources, exclusion, starvation, deadlock and livelock by actual failure condition |
| Producer–Consumer (p. 430) | **`CC-039`, `CC-040`**: bounded queue/backpressure and wake-up or closure contract; a queue itself is not a defect |
| Readers–Writers (pp. 430–431) | **`CC-041`**: choose progress/fairness guarantee with real workload and latency needs; continuous readers may starve writers |
| Dining Philosophers (p. 431) | **`CC-038`**: cyclic resource acquisition may deadlock, but multiple locks alone are not a finding |
| Beware Dependencies between Synchronized Methods (p. 431) | **`CC-016`**: individually synchronized methods do not protect a compound caller-level transaction. Client locking, server atomic operations or an adapter may be valid |
| Keep Synchronized Sections Small (pp. 431–432) | **`CC-042`**: avoid proven unnecessary contention but preserve critical atomic state operations |
| Writing Correct Startup and Shutdown Code Is Hard (p. 432) | **`CC-040`**: a producer exits while consumer waits indefinitely and parent cannot complete. No finding for intentionally indefinite servers without a stop contract |
| Testing Threaded Code / Spurious Failures (pp. 432–434) | **`CC-043`, `TE-019`**: credible scheduling-sensitive tests should vary relevant interleavings; don't dismiss intermittent failures after one green rerun |
| Get Your Nonthreaded Code Working First (p. 433) | **`AR-005`, `TE-006`**: meaningful policy units can be tested independently of scheduler; not a mandatory TDD sequence |
| Make Your Threaded Code Pluggable / Tunable (p. 434) | **`CC-043`, `CC-044`**: test doubles, worker counts and workload variation when they address meaningful risks. Do not add knobs without needs |
| Run with More Threads Than Processors / On Different Platforms (pp. 434–435) | **`CC-043`**: supported ways to trigger interleavings; not a universal production overprovisioning recommendation |
| Instrument Your Code / Hand-Coded / Automated (pp. 435–437) | **`CC-043`**: temporary test-only jiggling, randomized scheduling and recorded seeds; passing stress tests do not prove all schedules safe |
| 2025 Update: Data Integrity (p. 437) | **`CC-016`**: cloud functions and mobile UIs still share distributed state; no automatic assertion that all React Native/AWS Lambda architectures are unsafe |
| Joining a Game (pp. 438–439) | **`CC-016`**: eventually consistent DynamoDB role assignment produced duplicate roles and too many players; moving assignment to an administrator's serialized phase avoided this need for concurrent atomic allocation. DynamoDB can offer other consistency primitives; the failure is the *particular workflow*, not the mere database product |
| Working on a Shared Design (p. 439) | **`CC-016` positive example**: per-element logical lock with suitable transaction isolation avoided long DB transactions. A flag without atomic acquisition would not suffice; the source explicitly states the isolation caveat |
| Players Creating a Deck of Cards (pp. 439–440) | **`CC-016` exception**: the author intentionally accepted duplicate cards because the instructor can reject/reconcile them and collaboration is part of the game. Not every technically possible race must be "fixed" |
| Double-Deleting of Resources on Rerender (pp. 440–441) | **NEW `CC-062`**: independent React Native/Skia render lifecycles overlap asynchronous design loading/teardown, double-disposing native resources. This is specific *resource-lifetime ownership* distinct from generic lost updates (`CC-016`) or stuck shutdown (`CC-040`). Stop old rendering before replacement; only mount when ready |
| Loading Icon Resources (p. 441) | **`CC-018`**: missing icon initialization is a real prerequisite; parent provider ensures initialization precedes dependent rendering |
| Sharing Data (p. 441) | **Summary only, not new**: five case studies justify five different remedies, including deliberately doing nothing when conflict has no unacceptable product consequence |
| Conclusion (p. 442) | **Not a new signal**: source recommends small focused modules, narrow sharing and repeatable concurrency tests; no automatic "use locks" recommendation |

**Deduplication and false-positive control:** The new double-disposal condition requires demonstrated overlapping teardown or use-after-release of the *same resource identity*, not merely an async hook. If an idempotent disposer/reference owner already enforces lifetime, there may be no issue. For atomic updates, an eventually consistent store is not automatically unsafe: the required domain invariant and actual atomicity guarantees must be examined. Scope `CC-043` to an untested **credible** concurrency interleaving; no universal fixed stress-run count.

### Chapter 23 — The Two Values of Software (pp. 445–448): complete

**Primary source:** `OEBPS/xhtml/ch23.xhtml`, including “Keeping Options Open.” **Decision:** 0 new; existing `CC-054` and `AR-009` enriched with a second-edition citation and conditional exceptions.

| Section | Decision |
| --- | --- |
| Two Values: behavior versus structure (p. 445) | **Not promoted** as a standalone “bad structure” signal. The author values changeability, but a candidate still needs a specific detectable change-coupling or failure mechanism |
| Keeping Options Open (pp. 446–447) | **`CC-054`**: business policy's coupling to an incidental database/Web/transport implementation can prevent a supported change. **`AR-009`** counterbalance: do not build every hypothetical alternative or DI abstraction today |
| Database/Web/REST/DI framework examples (p. 446) | **Already covered `CC-054`, `CC-035`, `AR-009`**. No requirement to avoid all committed framework decisions or prove every DB can be swapped instantly |
| Conclusion (p. 447–448) | **Not promoted**: delaying *deferrable* decisions is an architecture design objective, not evidence that a chosen, low-volatility database itself is bad code |

### Chapter 24 — Independence (pp. 449–452): complete

**Primary source:** `OEBPS/xhtml/ch24.xhtml`. **Decision:** 0 new; enriched `CC-045` (use-case discoverability), `CC-052` (team/release coupling), `CC-054` (policy/operation topology), and `CC-035` (startup wiring).

| Section | Decision |
| --- | --- |
| Use Cases (p. 450) | **`CC-045`**: domain use cases should be discoverable in a shopping-cart application; no mandatory package naming/one-class-per-use-case rule |
| Operation (pp. 450–451) | **`CC-054`**: an architecture can support threads, processes or services as real requirements change. A monolith may also be entirely appropriate when it meets the supported operational contract |
| Development (p. 451) | **`CC-052`**: independent teams can benefit from a stable component boundary when they actually need independent change/release; organizational Conway/SRP concerns are not a mandate for one service per team |
| Deployment (p. 451) | **`CC-035`**: explicit startup/integration responsibilities enable deployability. Manual scripts/property tweaks may be operational problems but do not themselves prove a source-code dependency inversion failure |
| Leaving Options Open (pp. 451–452) | **`AR-009` exception and `CC-054`**: architecture balances uncertain use cases, deployment targets and team structure; speculative distributed decomposition can be worse than a coherent monolith |

### Chapter 25 — Architectural Boundaries (pp. 453–460): complete

**Primary source:** `OEBPS/xhtml/ch25.xhtml`, full boundary diagrams in the source, WikiPage/FitNesse narrative and conclusion. **Decision:** 0 new; enriched `CC-054` and `AR-009`; existing `CC-035`/port & adapter mechanisms already cover remaining meaningful conditions.

| Section | Decision |
| --- | --- |
| What Lines Do You Draw, and When? (pp. 453–456) | **`CC-054`**: policy code depends on a stable DatabaseInterface it owns; DatabaseAccess is the adapter depending *toward* policy. A dependency diagram's arrow direction is an investigation aid, not evidence without a material boundary |
| Plug-in Architecture (p. 457) | **`CC-054`, `CC-031`**: UI and DB can be plugins to independent business rules when replaceability/testing needs justify them. The author admits UI migration may still require significant adapter work, so no claim of effortless replacement |
| Case Study: FitNesse (pp. 457–459) | **`AR-009` exception**: the small WikiPage seam allowed an initial MockWikiPage, then in-memory pages, then flat-file persistence; a customer's optional MySQL adapter was not a feature the core had to implement preemptively. DB choice was deferred because the boundary cost was low and actually useful |
| Conclusion / Dependency Rule (pp. 459–460) | **`CC-054`**: source dependencies point toward business policy across an intended boundary. No requirement to introduce multiple deployable services in a monolith solely to resemble the diagrams |

### Chapter 26 — Clean Boundaries (pp. 461–474): complete

**Primary source:** `OEBPS/xhtml/ch26.xhtml`, written by **James Grenning**, including full Hydra hub/radio/ADC asynchronous communication, vendor RPC integration, Flask WebServer/Collector queue boundary, Python Queue/Process learning tests, and undefined Transmitter interface example. **Decision:** 0 new; selectively re-audited `CC-054` (originally sourced from Chapters 26–27) and enriched existing `CC-031`, `CC-032`, `CC-033`, `CC-035` and `CC-054`, without creating duplicate provider-boundary signals.

| Section | Decision |
| --- | --- |
| Third-Party IoT Framework: Lots o' Boundaries (pp. 462–466) | **`CC-031`**: HydraNetwork encapsulates vendor RPC; reply dispatcher and sensor-domain logic remain free of vendor-specific types. A low-cost one-off wrapper is not required without genuine integration change exposure |
| Hydra measurement and sync tokens (pp. 464–466) | **Covered `CC-016`, `CC-018`, `CC-031`**: async replies correlate by measurement interval. The source depicts a working boundary design, **not** evidence that the example code contains a real stale-reply bug |
| UI/Application Boundary / Collector and WebServer queues (pp. 466–469) | **`CC-054`, `CC-035`**: isolate Flask request handling from data collection/policy and use explicit message queues. Having two processes does not itself confer correctness; no universal requirement for multi-process architecture |
| SOLID and Hexagonal Architecture (pp. 469–470) | **`CC-054`, `CC-031`**: adapter can protect core from volatile or replaceable IoT vendor details. The example hypothesizes a new provider without built-in broadcast and shows such translation can be nontrivial |
| Exploring and Learning Boundaries (pp. 470–473) | **`CC-032`**: focused Queue/Process tests assert the operations Hydra relies on—success, full queue, timeout, process communication—and later help with Python 2→3 migration. Not a call to retest every third-party library method |
| Using Code That Does Not Yet Exist (pp. 473–474) | **`CC-033`**: consumer-owned Transmitter port can be defined while hardware API is unknown, followed by TransmitterAdapter and boundary tests when available. A FakeTransmitter alone is not proof the eventual vendor integration conforms |
| Clean Boundaries / conclusion (p. 474) | **Covered `CC-031`, `CC-032`, `CC-033`, `CC-054`**: minimize uncontrolled provider knowledge outside seams, maintain tests of actual consumer assumptions, and avoid copying speculative whole-vendor APIs |

**Chapter 26 source reconciliation:** `CC-054` remains partly grounded in the still-upcoming Chapter 27 Dependency Rule but now also has an explicit standalone Chapter 26 source entry and an explanation of the Hydra boundary. All source citations preserved. Chapter 27 must still be checked in its own sequence.


### Chapter 27 — The Clean Architecture (pp. 475–482): complete

**Primary source:** uploaded second-edition EPUB, OEBPS/xhtml/ch27.xhtml, including the four schematic architecture circles and the controller–use-case–presenter flow. **Decision: 0 new signals.** Re-audited CC-054 and enriched CC-031, CC-035 and AR-009 with independent second-edition chapter/page citations. Replaced the imprecise combined Chapters 26–27 publication in CC-054 with already-present individual Chapter 26 and newly added Chapter 27 references.

| Section | Decision and diagnostic qualification |
| --- | --- |
| Hexagonal, DCI, BCE and separation of concerns (p. 475) | **Already covered CC-054 / AR-009**; source presents several related styles, not one mandatory named architecture |
| Independence from frameworks, UI, database and external agency (pp. 475–476) | **CC-054 / TE-006**; inspect actual business-policy dependence on replaceable outer details and impeded independent testing |
| The Dependency Rule (p. 476) | **CC-054**; source-level dependencies should point to protected policy across an intended boundary; not all concrete imports are disallowed in an application |
| Entities (p. 477) | **Covered AR-005 / CC-054**; enterprise-level invariants can be functions and data, not necessarily a class literally named Entity |
| Use Cases (pp. 477–478) | **Covered CC-054 / CC-045**; application behavior may change with requirements, while database/UI frameworks should not dictate its implementation |
| Interface Adapters (p. 478) | **Enrich CC-031**; translate external formats into an application-owned model without exposing vendor ORM rows across the policy boundary |
| Frameworks and Drivers (p. 478) | **Covered CC-035 / CC-054**; outer-layer glue and concrete constructors can be legitimate |
| Only Four Circles? (p. 478) | **Enrich AR-009**; the author explicitly calls four circles schematic. Do not require four folders, interfaces everywhere or artificial DTO layers |
| Crossing Boundaries (pp. 478–479) | **Enrich CC-054**; runtime flow may call an outward presenter through a use-case-owned output port while source dependencies point inward |
| What Data Crosses the Boundaries (p. 479) | **Enrich CC-031**; application-owned DTOs, records, maps and function arguments are valid, framework-specific database rows in core contracts are the counterexample |
| A Typical Scenario (pp. 479–480) | **Enrich CC-035 exceptions**; controller, interactor and presenter arrangement is illustrative, not evidence that every concrete adapter must be injected |
| Conclusion (pp. 480–482) | **Not promoted**; avoid generic findings merely because a repository does not resemble the diagram |

**Cross-signal distinction:** CC-054 is business policy importing replaceable outer types; CC-031 is broad third-party detail leakage; CC-035 is operational implementation selection during runtime behavior. Prefer the most specific demonstrated coupling.

### Chapter 28 — Harm (pp. 495–502): complete

**Primary source:** OEBPS/xhtml/ch28.xhtml. Ethical commitments and incidents described by the author are **book claims and examples**, not new independent historical investigations. **Decision: 0 new signals.** Re-audited CC-058 and enriched CC-023, AR-019; RG-CS-016 Dead Code received a separate source citation in its owning PR #30.

| Section | Decision and diagnostic qualification |
| --- | --- |
| The professional pledge and No Harm to Society (pp. 495–497) | **Not promoted**; moral responsibility, Volkswagen and Healthcare.gov accounts are not themselves localizable code findings. Use specific security/functional signals if there is evidence |
| Harm to Function — Knight Capital (pp. 497–498) | **Re-audit CC-058**; the book states only seven of eight servers were updated; an older server still ran the retired Power-Peg algorithm under a newly repurposed flag. Check both older-handler reachability and mixed-version flag semantics |
| Harm to Function — safety and financial impact (pp. 498–499) | **CC-023**; test assurance should be proportional to real, consequential contract risks; no absolute guarantee or mandatory coverage percentage |
| No Harm to Structure (pp. 499–500) | **AR-019 / RG-CS-016**; the supposedly dead path could still execute. Prefer narrower CC-058 if a reused flag triggers retired behavior; do not call merely dormant code unreachable |
| Soft (pp. 500–501) | **Covered AR-005 / CC-054 / CC-037**; the author's priority for maintainable structure is not a standalone defect condition |
| Tests (pp. 501–502) | **Covered CC-023 / CC-037**; author values TDD/TCR/small bundles, but another adequately verified workflow is not inherently defective |

**False-positive guardrail:** Chapter 31 explicitly endorses safely controlled feature toggles for unfinished new work. Chapter 28 warns about *reusing a control value while old behavior remains executable*. The general existence of a feature flag is never sufficient evidence for CC-058.

### Chapter 29 — No Defect in Behavior or Structure (pp. 503–510): complete

**Primary source:** OEBPS/xhtml/ch29.xhtml. **Decision: 0 new signals.** Existing CC-037 and AR-005 enriched.

| Section | Decision and diagnostic qualification |
| --- | --- |
| Do not knowingly accumulate defects (p. 503) | **Not promoted**; a professional oath is not a concrete condition an agent can establish from a diff |
| Making It Right (p. 504) | **CC-037**; clean up after small verified behavior increments. Choosing a different workflow is not proof of unverified refactoring |
| What Is Good Structure? (pp. 504–505) | **AR-005**; rigidity (small change forces widespread builds), fragility (one change risks unrelated behavior), immobility (reuse drags unrelated system) are observable symptoms, not three independent catch-all findings |
| Eisenhower’s Matrix (pp. 506–507) | **Not promoted**; prioritization of long-term structure over short-term urgency is an opinion, not a stand-alone code defect |
| Programmers Are Stakeholders / Do Your Best (pp. 507–510) | **Covered CC-023 / CC-037 in principle**; no objective basis for diagnosing a person's professionalism or intention from source code alone |

### Chapter 30 — Repeatable Proof (pp. 511–518): complete

**Primary source:** OEBPS/xhtml/ch30.xhtml, including Dijkstra's mathematical proof example, structured programming, decomposition, and tests as empirical evidence. **Decision: 0 new signals.** Existing CC-034 and TE-020 enriched.

| Section | Decision and diagnostic qualification |
| --- | --- |
| Repeatable Proof / Dijkstra (pp. 511–512) | **Not promoted**; biographical and historical material is context, not a code review signal |
| Proving Correctness (pp. 512–514) | **Covered CC-023 / CC-034**; enumeration, induction and abstraction describe mathematical verification; the text also explains why handwritten proofs for every ordinary function are impractical |
| Structured Programming (pp. 514–516) | **Covered CC-019 / AR-005**; sequence, selection, iteration support reasoned control flow. Do not flag a language feature such as GOTO or early return without a concrete harmful path |
| Functional Decomposition (pp. 516–517) | **Covered AR-005 / TE-006**; separable behavior contracts support focused reasoning and tests; not a maximum function-length rule |
| Test-Driven Development et al. (pp. 517–518) | **CC-034 / TE-020**; tests offer repeatable empirical *evidence*, not formal mathematical proof that all possible behaviors are correct. Seconds/minutes is the author's aspiration rather than a universal CI time limit |

### Chapter 31 — Small Cycles (pp. 519–528): complete

**Primary source:** OEBPS/xhtml/ch31.xhtml, all headings including source-control history, Continuous Integration, Branches versus Toggles, Continuous Deployment, Continuous Build. **Decision: 1 new signal, CC-063 — Incomplete Feature Is Reachable in a Production Release** (pp. 525–527). Existing CI-001, CI-002, TE-018 and CC-058 enriched.

| Section | Decision and diagnostic qualification |
| --- | --- |
| The History of Source Code Control / Punch Cards (pp. 519–523) | **Not promoted**; history motivates short feedback cycles but is not independently reportable code risk |
| Early Continuous Integration / Short Cycles (pp. 523–524) | **CI-001**; assess actual validation and integration waiting, not arbitrary minutes per commit |
| Continuous Integration (pp. 524–525) | **CI-001 / CI-002**; shorten feedback while retaining necessary assurance; no mandate to run a full production-quality suite after every draft push |
| Branches versus Toggles (pp. 525–526) | **NEW CC-063**; an unfinished feature included in a production build must remain unreachable to unapproved cohorts through relevant routes, jobs and APIs, not just a hidden UI button |
| Isolated parser rewrite exception (p. 526) | **CC-063 exception**; author deliberately allowed a weeks-long isolated feature branch. No arbitrary branch-age limit is justified |
| Toggles unnecessary if feature completes before next release (p. 526) | **CC-063 exception**; don't require a toggle framework for every branch, unfinished Draft or fully completed feature |
| Continuous Deployment (pp. 526–527) | **CI-002 exceptions**; being technically deploy-ready differs from business release scheduling and approval |
| Continuous Build (pp. 527–528) | **TE-018**; disabling a failing test solely to obtain a green status destroys regression evidence. Valid owned quarantine with an agreed remediation is different |
| Run checks locally before pushing (p. 528) | **CI-009 / CI-001 already covered**; diagnose real local/CI contract mismatch or avoidable feedback cost, not merely a non-green draft run |

**Source-fidelity note on CC-063:** the chapter recommends keeping unfinished features disabled until release, and gives examples of toggles and branches; it does **not** document a real incident of an unfinished feature accidentally exposed via a direct HTTP API or background worker. These concrete bypass checks are a clearly labeled **Iron Bro editorial inference**. A warning still requires demonstrated unwanted production reachability.

**CC-063 versus CC-058:** CC-063 requires an intentionally unfinished feature, a released production artifact, and a reachable path contrary to the release policy. CC-058 requires a reused old flag meaning and a still executable *retired* handler (possibly only in an older deployment). A single incident can have both ingredients; choose the primary independently actionable root cause.


### Chapter 32 — Relentless Improvement (pp. 529–532): complete

**Source:** uploaded second-edition EPUB, OEBPS/xhtml/ch32.xhtml, all five named subsections. **Decision: 0 new signal IDs.** Re-audited original candidate CC-056 against the complete Mutation Testing/Semantic Stability discussion, and substantively enriched TE-015, TE-007, CC-023 and CC-037. Added individual chapter/page-identified second-edition publications where appropriate. CC-056 already had the correct Chapter 32 edition citation; preserved it rather than adding a redundant citation.

| Named section | Decision, actual source, and false-positive guardrail |
| --- | --- |
| Relentless Improvement / Boy Scout Rule (p. 529) | **Covered CC-037, AR-005.** The author advocates continual small cleanups but admits some are subjective or primarily improve developer understanding. No signal for failing to edit unrelated code during every commit |
| Test Coverage (pp. 529–530) | **Enrich TE-007, TE-015.** Line/branch coverage is execution evidence, not assertion quality. The author **explicitly rejects using raw coverage targets as punitive management metrics or universal build-failure gates**. Diagnose missing useful instrumentation or demonstrably hollow assertions, not a threshold alone |
| Mutation Testing (p. 530) | **Re-audit CC-056.** A mutant changes semantics; if a relevant non-equivalent behavioral mutant survives assertions that claim to protect the required result, there is a substantive oracle gap. Equivalent, irrelevant, unobserved and unspecified mutations are not confirmed defects; the author's ideal of killing every mutant is not an unconditional numerical gate |
| Runtime of mutation testing (p. 530) | **CC-056 exceptions.** The author acknowledges even small systems can spend hours in mutation runs and suggests occasional batch execution. No requirement to run full mutation testing on each draft commit |
| Semantic Stability (pp. 530–531) | **Enrich CC-023.** The intent is tests failing for broken *required behaviors*; coverage, mutation testing and acceptance examples complement each other, none proves correctness |
| Cleaning (p. 531) | **Enrich CC-037 exceptions.** Tiny naming and organizational refactors can exercise design flexibility; without a concrete risk, disliking the author's style or the programmer's learning process is not a reportable smell |
| Creations (pp. 531–532) | **Not promoted.** Continuously improving plans, schedules, documentation and code is a broad professional principle, not an independent source-localizable defect |

**Important source distinction:** Chapter 32 rhetorically connects 100% coverage with semantic sensitivity, but executable line/branch coverage *alone* cannot establish that every meaningful mutation fails. The very next discussion introduces mutation testing to find assertion gaps; Iron Bro's CC-056 requires a **demonstrated non-equivalent surviving mutation**, not a claim that high coverage equals correctness. **Dedup:** TE-015 requires specific metric-oriented misleading verification; TE-007 requires unavailable coverage tooling/reporting; CC-023 is general missing credible contract assurance; CC-056 is the narrower existing-tests-but-undetected-semantic-change case. Prefer one root cause.

### Chapter 33 — Maintain High Productivity (pp. 533–538): complete

**Source:** OEBPS/xhtml/ch33.xhtml, including Viscosity, Building, Testing, Debugging, Deploying, Managing Distractions, Meetings, Music, Mood, The Flow, and Time Management. **Decision: 0 new signal IDs.** Enriched CI-001 and TE-006 with Chapter 33 publications and conditional criteria. Other points describe workflow, subjective preferences or management conduct, not code-review-localizable anti-quality mechanisms.

| Named section | Decision, actual source, and false-positive guardrail |
| --- | --- |
| Productivity / Viscosity (pp. 533–534) | **CI-001.** Developer throughput includes build, test, debugging and deployment feedback. A slow pipeline becomes actionable when the wasted time and safe alternative are identifiable |
| Building (p. 534) | **Enrich CI-001**; measure waiting, relevant cache/affected packages and validation cost. The author's blanket 'one or two minutes' target is an aspiration, **not** an Iron Bro build-time defect threshold. CI-004, CI-007 and CI-012 remain available for demonstrated specific root causes |
| Testing (pp. 534–535) | **Enrich TE-006, CI-001.** Examples include repeated login, UI navigation, slow DB queries and peripheral devices merely to set up unrelated assertions. Add an appropriate test-only seam, builder or mock while retaining independently valuable real auth/navigation/integration tests. The claim 'one login test should be enough' is an author preference, not a general security contract |
| Debugging (p. 535) | **Covered CC-023, CC-056.** Trustworthy automated verification reduces some debugging uncertainty. No source-derived rule that sufficient coverage or mutation scores make debugging negligible |
| Deploying (p. 535) | **Not promoted as new.** Author recommends scripted, one-click, tested deployments. Manual delivery can be a genuine operational risk, but this chapter supplies no independently diagnosed source-code defect; investigate concrete automation/reproducibility needs under existing CI/tooling work |
| Managing Distractions / Meetings (pp. 535–536) | **Not promoted.** Meeting attendance and team scheduling are workplace decisions, not code conditions; do not prescribe leaving meetings to an automated code reviewer |
| Music (p. 536) | **Not promoted.** The writer's personal theory about music and concentration is not established source-code evidence or a universal cognitive result |
| Mood / The Flow (pp. 536–537) | **Not promoted.** Subjective working-state advice and personal anecdotes cannot support inspecting a developer's character or musical habits from code |
| Time Management / Pomodoro (pp. 537–538) | **Not promoted.** 25-minute focus blocks are one voluntary productivity method, not a compliance rule or code signal |

### Chapter 34 — Work as a Team (pp. 539–542): complete

**Source:** OEBPS/xhtml/ch34.xhtml, including both named subsections and all concluding remote-team guidance. **Decision: 0 new IDs, 0 signal changes.**

| Section | Decision |
| --- | --- |
| Team resiliency / coverage for absent teammate (p. 539) | **Not a source-code signal by itself.** Knowledge silos may affect continuity; require a concrete repository artifact/undocumented operational dependency for a relevant existing documentation or workflow finding, rather than judging team composition |
| Collaborative Programming (pp. 539–540) | **Not promoted.** Pairing/mobbing is the author's preferred knowledge-sharing practice; absence is not evidence of defective code |
| Open/Virtual Office (pp. 540–542) | **Not promoted.** Co-location, always-on audio/video, six overlapping hours and quarterly in-person meetings are author preferences, not technical code standards. Do not infer that remote teams necessarily produce poor code from this book claim |

### Chapter 35 — Estimate Honestly and Fairly (pp. 543–552): complete

**Source:** OEBPS/xhtml/ch35.xhtml including its two personal historical stories, three-point estimates and PERT calculations. **Decision: 0 new IDs, 0 signal changes.** The chapter is about communicating project uncertainty and avoiding dishonest commitments, not recognizing a poor implementation pattern inside code.

| Section | Decision |
| --- | --- |
| Lies (pp. 543–544) | **Not promoted.** Back-solving from a mandated date can disguise uncertainty, but the presence of a deadline or target schedule is not itself evidence a source file contains a defect |
| Honesty, Accuracy, Precision (pp. 544–545) | **Not promoted.** A project estimate as an honest range is a planning/review-process concept, not a code signature |
| Lessons from Me / Story #1 Vectors (pp. 545–546) | **Not promoted.** The author's 1978 firmware/ROM chip-vectoring underestimate illustrates planning uncertainty; no independent modern code signal can be extracted without an actual technical symptom |
| Story #2 pCCU / The Lesson (pp. 546–547) | **Not promoted.** A special-case customer configuration simplified a hardware project far beyond the original estimate. Illustrates asymmetric uncertainty, not a universal instruction to special-case customer requirements |
| Accuracy and Precision (pp. 547–548) | **Not promoted.** Three estimates (best/normal/worst, approx 5/50/95%) communicate uncertainty. Their numeric assumptions are author guidance and not independently validated by this audit |
| Aggregation (pp. 548–549) | **Not promoted.** The source uses PERT formulas for expected time and variance aggregation; applicability depends on project/task distributions and correlation, and no code-review defect should be inferred from not using PERT |
| Honesty (pp. 549–550) | **Not promoted.** Distinguish a risk-informed estimate from a commitment in stakeholder communication |
| Pressure (pp. 550–552) | **Not promoted.** Negotiation and manager pressure concern work policy, not code quality. No generalized 'optimistic estimates are AI slop' signal |

### Chapter 36 — Respect for Fellow Programmers (pp. 553–554): complete

**Source:** OEBPS/xhtml/ch36.xhtml, one short section after the chapter heading. **Decision: 0 new IDs, 0 changes.** The text calls for professional respect without discrimination. This is important interpersonal conduct, **not** a machine-checkable warning about a code fragment; the review agent must not infer a developer's identity, beliefs or personal attributes from source code.

### Chapter 37 — Never Stop Learning (printed pp. 555–556): complete

**Primary source:** supplied second-edition EPUB `OEBPS/xhtml/ch37.xhtml` (read in full). **Decision: 0 new signals, 0 enrichment.** This chapter completes the author's ten professional commitments but does not present a demonstrable source-code quality problem.

| Source passage | Decision and distinction |
| --- | --- |
| Learn across static, dynamic, functional, procedural, logic and stack languages (p. 555) | **Not a code-review finding.** Familiarity with multiple paradigms can improve engineering judgment but agent inspection cannot confirm a person's professional education from the presence of one language in a repository |
| Read old and new literature, study frameworks and methodologies (p. 555) | **Not promoted.** A programmer may use established patterns correctly without citing books, and code cannot prove the author has or has not read them |
| Responsibility for training and the stated 50–60 weekly work hours (p. 556) | **Not promoted.** These are Martin's personal career/workload recommendations, not universal professional obligations or machine-checkable quality criteria. No signal about insufficient hours or employer-provided training |

### Appendix — The Clean Code Debate (printed pp. 561–614): complete

**Primary source:** supplied EPUB `OEBPS/xhtml/app.xhtml`, full text and included Java code for both authors' PrimeGenerator rewrites, as well as the comments and TDD arguments. This is a debate **between Robert C. Martin and Dr. John Kenneth Ousterhout**, conducted September 2024–February 2025. Record the author's individual position explicitly: disagreement in the source is **not a universal Clean Code rule**.

**Decision: 1 new narrow signal, `CC-064`** (*Performance-Critical Refactor Discards Early Termination*, from measured PrimeGenerator regression, pp. 599–603). Existing `AR-009`, `CC-045`, `CC-018`, `DO-001`, `DO-002`, `CC-022`, `CC-037`, `TE-006` and `TE-011` enriched with separate appendix source citations. The two relevant Refactoring.Guru records—`RG-CS-001` Long Method and `RG-RT-001` Unnecessary Method Indirection—were enriched on their owning PR #30, not copied into PR #39.

| Original appendix section | Decision and source-based qualification |
| --- | --- |
| Introductions (pp. 561–563) | **Not a new signal.** Both authors state the engineering aim is to make systems understandable and modifiable; Ousterhout frames complexity as amount/accessibility of required information and Martin emphasizes code readers. This is a diagnostic objective, not an independently reproducible defect |
| Method Length (pp. 563–575) | **Enrich `AR-009`, `CC-045`, `CC-018`, `RG-CS-001`, `RG-RT-001`.** Ousterhout favors *deep* interfaces and warns that many shallow, entangled methods can hide essential cross-call state. Martin favors more named decomposition, but agrees it can go too far. In PrimeGenerator, `isMultipleOfNthPrimeFactor` indirectly requires `candidate` to increase monotonically across invocations. A long cohesive algorithm can be clearer than several entangled small helpers; a useful short named function is not automatically shallow |
| Method Length Summary (pp. 575–576) | **No new rule.** They agree modularity matters and over-decomposition is possible, but **disagree** about how much entanglement/extra navigation is justified and whether method order compensates. Do not encode an arbitrary 2–4/20-line limit or one level of abstraction as a categorical gate |
| Comments (pp. 576–589) | **Enrich `DO-001`, `DO-002`, `CC-022`.** Ousterhout argues API comments and explanations of nonobvious algorithmic rationale are essential; Martin doubts redundant/stale comments and prefers intention-revealing code. They **both** allow useful comments and acknowledge misleading comments cost readers. They disagree on ordinary comment frequency and trust. Specific contract examples include hidden state mutation and why a prime's square is a valid starting multiple. Neither every comment nor every absence of Javadoc is a valid issue |
| Comments Summary (pp. 589–591) | **No new rule.** Ousterhout says missing comments are more harmful and Martin reports high cost from inaccurate/redundant comments. These are opposing experiential assessments, not measured universal relative costs. Preserve both public and internal interface contract exceptions |
| John's Rewrite of PrimeGenerator (pp. 591–596) | **`DO-002`, `CC-045`, `AR-009`.** Ousterhout's single-method rewrite uses explanatory comments for the nonobvious sieve algorithm; Martin accepts that it is clearer than earlier code but finds real inaccuracies or confusing terms in some comments (e.g. a claim of odd multiples includes the even multiple of 2). Check actual accuracy/reader benefit, not density or the author's preferred approach |
| A Tale of Two Programmers (pp. 596–599) | **`DO-001` and `DO-002` safeguard:** each author struggles to explain a mechanism familiar to them: names may be opaque and comments may be wrong. They agree other readers should review such explanations. A source comment's mere existence is not evidence that necessary contract knowledge is discoverable |
| Bob's Rewrite of PrimeGenerator2 (pp. 599–603) | **NEW `CC-064`.** Martin's first rewrite splits a formerly early-exiting candidate scan into a full update of all tracked multiples followed by a second test. Ousterhout reports 5–10× extra loop iterations and a 3–4× slowdown on his tested inputs. Martin accepts the problem and revises the code; both report later timings. **These are author-reported measurements, not independently re-run benchmarks**. Only report if a real refactor introduces unnecessary unconditional scanning on a relevant performance-sensitive path. The narrow performance regression is distinct from `CC-037` (missing behavior-preservation verification) and generic abstraction cost `AR-009`. No new signal merely for using a labeled `continue`—the authors disagree on its readability |
| Test-Driven Development (pp. 603–612) | **Enrich `CC-037`, `TE-006`, `TE-011`.** Ousterhout supports prompt small *code-first bundles* then complete tests, worries about TDD's focus on tactical increments, and values initial design. Martin explains TDD's three laws, Red–Green–Refactor, test feedback and intentional design alongside small cycles. Both agree unit tests and safe refactoring are essential, and either disciplined method can produce good outcomes. The source contains **no comparative empirical evidence establishing TDD or bundling as globally superior**; do not signal TDD usage or absence |
| TDD Summary (pp. 612–613) | **No new method mandates.** They continue to disagree about typical risks/benefits and agree that disciplined TDD and bundling can both yield acceptable designs. Diagnosis requires an actual observed coupling, missing test, or unsafe refactor, not selection of one workflow |
| Closing Remarks (pp. 613–614) | **Not a new signal.** Ousterhout maintains that short-methods/no-comments/TDD prescriptions can obscure design trade-offs; Martin respectfully disagrees and says some of Ousterhout's ideas informed the second edition. This appendix expressly undercuts treating one author’s subjective preference as Iron Bro's absolute standard |

**Appendix signal dedup map:** `CC-064` = objectively relevant lost early exit/full traversal in a performance-sensitive refactor; `CC-037` = meaningful change claimed to preserve a verified contract without proportionate validation; `AR-009`/`RG-RT-001` = shallow or redundant abstraction; `CC-045` = discoverability of actually intertwined implementation; `CC-018` = hidden cross-call precondition; `DO-002` = important contract/rationale inaccessible where needed; `DO-001` = demonstrably redundant or misleading documentation. A single PrimeGenerator example may illustrate several, but an agent should report one primary root cause and avoid stacking generic labels.

**Source attribution:** The book includes both sides. In particular, assertions that missing comments cost Ousterhout more, that Martin finds misleading comments dangerous, and the reported 3–4× PrimeGenerator slowdown are **speaker-attributed statements**, not independent experimental facts established by Iron Bro.

### Sequential source reading complete

All 37 main chapters and the appendix have been reviewed from the supplied second-edition EPUB. The next phase is *catalog verification*, not inventing additional work from the book: validate the 16 new signals' categories, frontmatter, source locators, duplicates against PR #31 and PR #30, and run executable repository quality checks if an environment can be accessed. Keep PR #39 in Draft until those gates are satisfied.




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
| 7 | Clean Functions | **Sequential complete:** 0 new; 5 parent signals and 3 PR #30 signals referenced/enriched as mapped above |
| 8 | Function Heuristics | **Sequential complete:** 0 new; explicit argument, CQS, DRY, side-effect and structured-programming mapping |
| 9 | The Clean Method | **Sequential complete:** **new `CC-059` test-oracle circularity**, plus existing testing/architecture/reference enrichment |
| 10 | One Thing | **Sequential complete:** 0 new; meaningful extraction, Video Store changes, fragile test coverage and false-positive tradeoffs |
| 11 | Be Polite | **Sequential complete:** 0 new; stepdown/readability mechanisms map to `CC-019` and `CC-045` |
| 12 | Objects and Data Structures | **Sequential complete:** 0 new; `CC-028`, `CC-027` plus three existing PR #30 signals enriched |
| 13 | Clean Classes | **Sequential complete:** 0 new; SRP/OCP and AI-test source details mapped to existing catalog; 5 PR #39 + 3 PR #30 files touched across chapters 12–13 |
| 14 | Testing Disciplines | **Sequential complete:** 0 new; three valid test disciplines, Humble Object and dirty-test costs mapped with source-specific exceptions |
| 15 | Clean Tests | **Sequential complete:** 0 new; corrected Single Assert vs Single Act, FIRST, AAA and test design source citations |
| 16 | Acceptance Testing | **Sequential complete:** 0 new; acceptance-oracle independence and negative-path verification mapped to existing signals |
| 17 | AIs, LLMs, and God Knows What | **Sequential complete:** 0 new; `CC-055` and `CC-037` strengthened; distinguish failing generated tests from inferred common-mode agreement |
| 18 | Simple Design | **Sequential complete:** 0 new; YAGNI, aspirational test coverage, expression, accidental duplication and size mapped |
| 19 | SOLID Principles | **Sequential complete:** 0 new; `CC-049` narrowed to taxi-protocol conformance, Square/Rectangle reserved for `RG-CS-007`; SOLID mappings verified |
| 20 | Component Principles | **Sequential complete:** **2 new: `CC-060` (REP) and `CC-061` (SAP)**; `CC-051`–`CC-053` and `CC-057` re-audited |
| 21 | Continuous Design | **Sequential complete:** 0 new; four Cs and examples mapped to cohesion, testability and coverage-metric signals |
| 22 | Concurrency | **Sequential complete:** **1 new `CC-062`** cross-lifecycle double disposal; 2025 update cases mapped to existing concurrency/test/lifecycle signals |
| 23 | Two Values of Software | **Sequential complete:** 0 new; option-preserving policy boundaries mapped to `CC-054` and `AR-009` with exceptions |
| 24 | Independence | **Sequential complete:** 0 new; use-case/operation/development/deployment independence mapped to existing signals |
| 25 | Architectural Boundaries | **Sequential complete:** 0 new; FitNesse WikiPage deferred-persistence case supports existing ports, boundaries and YAGNI exceptions |
| 26 | Clean Boundaries | **Sequential complete:** 0 new; Hydra IoT and Transmitter seam, learning tests and core isolation map to `CC-031`–`CC-035` and `CC-054` |
| 27 | Clean Architecture | **Sequential complete:** 0 new; CC-054 re-audited; CC-031, CC-035, AR-009 enriched; boundary direction and DTO exceptions |
| 28 | Harm | **Sequential complete:** 0 new; CC-058 re-audited; AR-019, CC-023 and RG-CS-016 enriched |
| 29 | No Defect in Behavior or Structure | **Sequential complete:** 0 new; CC-037, AR-005 enriched; rigidity, fragility, immobility are diagnostic effects |
| 30 | Repeatable Proof | **Sequential complete:** 0 new; CC-034 and TE-020 enriched; tests are empirical evidence, not mathematical proof |
| 31 | Small Cycles | **Sequential complete:** **new CC-063**; CI-001, CI-002, TE-018, CC-058 enriched or clarified |
| 32 | Relentless Improvement | **Sequential complete:** 0 new; CC-056 re-audited; TE-015, TE-007, CC-023, CC-037 enriched; mutation and coverage not score-based hard gates |
| 33 | Maintain High Productivity | **Sequential complete:** 0 new; CI-001, TE-006 enriched; build/test bottlenecks require measured concrete impact, not personal timing targets |
| 34 | Work as a Team | **Sequential complete:** 0 new, 0 enriched; collaboration/co-location are organizational practices, not code defects |
| 35 | Estimate Honestly and Fairly | **Sequential complete:** 0 new, 0 enriched; uncertainty/PERT and commitments belong to project planning, not code-review signals |
| 36 | Respect for Fellow Programmers | **Sequential complete:** 0 new, 0 enriched; professional respect is not a source-code finding |
| 37 | Never Stop Learning | **Sequential complete:** 0 new, 0 enriched; professional learning and work-hour preferences not source-code findings |
| Appendix | Clean Code Debate | **Sequential complete:** **new CC-064**; balanced Martin/Ousterhout method, comment and TDD debate; 9 existing signals + 2 PR #30 signals enriched |

## Final source, metadata and cross-catalog checks (2026-12-02)

- **Book coverage:** the supplied EPUB was opened directly; the chapter-level source log now covers Chapters **1–37** and `OEBPS/xhtml/app.xhtml` (printed pp. 561–614). Debated positions are attributed to **John K. Ousterhout** or **Robert C. Martin**, and the reported PrimeGenerator timings are not represented as independent benchmarks.
- **New signal count:** exactly **16** Markdown candidates, `CC-049` through `CC-064`, live in stacked PR #39. No new skill artifacts, catalog API/schema changes or database tables were introduced.
- **Structural check:** all 16 files have stable unique matching IDs; `source: ai`; `basis: literature-derived`; the five required sections; an unambiguous `supportingPublications` title/URL pair; at least one official *Clean Code*, second-edition citation; and no unresolved references to existing catalog signal IDs. Category tags used are `ai-engineering`, `architecture`, `ci`, `code-quality`, `dependencies`, `frontend`, `performance`, `reliability` and `testing`. The `performance` review category is also used by the earlier `CC-044`.
- **Source-fidelity exclusions:** `CC-055` is explicitly framed as a **joint erroneous-interpretation risk inferred by Iron Bro**; the author's generated Chapter 17 scenario tests actually fail, rather than providing falsely reassuring green assertions. `CC-063` extrapolates from Martin's advice to *gate* unfinished features to concrete API/worker bypasses; the book does not present a case study of such an escape. `CC-064` cites Ousterhout's reported benchmark and Martin's repair, not a universal slowdown factor or a prohibition on decomposing functions.
- **Cross-catalog overlap:** `CC-049` addresses provider interoperability and deliberately excludes the `Square/Rectangle` inheritance case already described by PR #30 `RG-CS-007`; `CC-050` is about **consumer interface** granularity while `CC-053` concerns **reused component** payload/release coupling; `CC-051` is a cross-component dependency cycle while `CC-052` is repeated same-reason co-change; `CC-057` is wrong **dependency direction**, while `CC-061` is a **volatile concrete producer** constrained by many consumers; `CC-060` concerns the supplier's **stable released unit** rather than `DE-009` consumer lockfile pinning. `CC-059` examines a shared production-derived **test oracle** rather than an AI-origin misunderstanding in `CC-055`; `CC-056` requires a meaningful **surviving mutant** rather than simple line coverage or metric gaming; `CC-062` is double disposal/use-after-release across lifecycle owners, not generic shared-state races; `CC-063` is new unfinished behavior exposed in production versus `CC-058` old retired behavior revived by reusing a control; `CC-064` is a **specific lost early exit** in a measured hot path rather than general unverified refactoring (`CC-037`) or redundant method indirection (`RG-RT-001`). Do not issue multiple reports for one observed root cause.
- **Original references:** earlier first-edition `Clean Code` citations and Refactoring.Guru publications were preserved rather than silently replaced. Where the owning signal lives in Refactoring.Guru PR #30, source-attribution changes were committed there, with its branch kept Draft; no PR #30 files were copied into PR #39.
- **Executable checks unavailable here:** the GitHub connector can inspect/update metadata and files but does not supply a checked-out repository for its package scripts; a local `git ls-remote` failed to resolve `github.com`, and the PR HEAD currently has no Actions runs or combined statuses. Therefore **formatting, project-specific metadata/schema validation, code generation, and CI gates have not been shown to pass**. This is a clear remaining prerequisite to Ready for Review.

## Remaining validation and editorial work

- [x] Verify the supplied second-edition EPUB metadata, full chapter list and the passages used for new records.
- [x] Add sixteen contextual **candidate** signals (`CC-049`–`CC-064`) with chapter/page-specific second-edition references, subject to final cross-catalog technical review and possible consolidation.
- [x] Finish the source-order close reading of **all 37 chapters and the debate appendix**, including all previously selective candidate source sections.
- [ ] Check original first-edition passages and PR #30 overlaps where a distinction is borderline.
- [x] Perform a connector-backed **structural validation of all 16 new signal files**: unique IDs `CC-049`–`CC-064`, complete required prose sections, attribution and literature-derived basis, category tags, one-to-one unique publication titles/URL fields, official second-edition publication citation and no broken references to pre-existing catalog signal IDs. **16/16 passed**. This is not proof that all source assertions are correct.
- [ ] Run executable format/schema/build checks against the actual repository checkout and address any failures. No local clone was available (GitHub DNS resolution failed), and the current PR #39 HEAD reported no GitHub Actions runs or combined commit statuses; **no green CI claim**.
- [ ] Conduct independent technical/editorial review before changing this PR from Draft.

**Keep this stacked [PR #39](https://github.com/KiT-Maverik/iron-bro/pull/39) as Draft; do not merge it independently while PR #31 remains unmerged.**
