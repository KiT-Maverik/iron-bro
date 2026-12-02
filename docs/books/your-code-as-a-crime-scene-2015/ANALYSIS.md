# Book analysis — Your Code as a Crime Scene (2015)

## Source and scope

- **Book:** *Your Code as a Crime Scene: Use Forensic Techniques to Arrest Defects, Bottlenecks, and Bad Design in Your Programs*
- **Author:** Adam Tornhill
- **Edition / printing:** first edition, P1.0, March 2015
- **Publisher:** The Pragmatic Bookshelf / The Pragmatic Programmers
- **ISBN-13:** 978-1-68050-038-7
- **Official publication:** https://pragprog.com/titles/atcrime/your-code-as-a-crime-scene/
- **Source examined:** user-supplied 208-page PDF containing the 2015 book; bibliographic details checked against the publisher.
- **Method:** read consecutive groups of five numbered chapters; compare candidate mechanisms with the canonical catalog on `master` and relevant open content PRs; edit only this book's branch; cite the publication in every new or enriched signal.
- **Interpretation:** a Git-history heuristic is *probabilistic triage*, not proof of a bug, bad code, negligent developer or required refactoring. Historical versions, commit granularity, bulk formatting, generated code, renames, intended activity and absence of active change all require consideration.

## Complete numbered table of contents and progress

| Chapter | Printed pages | Sections in the supplied edition | Review status |
| --- | --- | --- | --- |
| 1. Welcome! | 1–9 | About This Book; Optimize for Understanding; How to Read This Book; Toward a New Approach; Get Your Investigative Tools | **Reviewed — batch 1:** methodology, no independently actionable signal |
| 2. Code as a Crime Scene | 13–22 | Meet the Problems of Scale; Get a Crash Course in Offender Profiling; Profiling the Ripper; Apply Geographical Offender Profiling to Code; Learn from the Spatial Movement of Programmers; Find Your Own Hotspots | **Reviewed — batch 1:** new YCS-001, with Chapter 3 |
| 3. Creating an Offender Profile | 23–33 | Mining Evolutionary Data; Automated Mining with Code Maat; Add the Complexity Dimension; Merge Complexity and Effort; Limitations of the Hotspot Criteria; Use Hotspots as a Guide; Dig Deeper | **Reviewed — batch 1:** new YCS-001; contextual false-positive handling |
| 4. Analyze Hotspots in Large-Scale Systems | 35–45 | Analyze a Large Codebase; Visualize Hotspots; Explore the Visualization; Study the Distribution of Hotspots; Differentiate Between True Problems and False Positives | **Reviewed — batch 1:** AR-005 enriched, with source attribution |
| 5. Judge Hotspots with the Power of Names | 47–53 | Know the Cognitive Advantages of Good Names; Investigate a Hotspot by Its Name; Understand the Limitations of Heuristics | **Reviewed — batch 1:** naming maps to CC-022 (open PR #31); AR-005 enriched with names as a weak cohesion clue |
| 6. Calculate Complexity Trends from Your Code's Shape | 55–64 | Complexity by the Visual Shape of Programs; Learn About the Negative Space in Code; Analyze Complexity Trends in Hotspots; Evaluate the Growth Patterns; From Individual Hotspots to Architectures | **Reviewed — batch 2:** YCS-001 enriched with complexity-trend diagnosis and formatter/style caveats |
| 7. Treat Your Code As a Cooperative Witness | 67–76 | Know How Your Brain Deceives You; Learn the Modus Operandi of a Code Change; Use Temporal Coupling to Reduce Bias; Prepare to Analyze Temporal Coupling | **Reviewed — batch 2:** new YCS-002 (implicit temporal coupling); explicitly excluded expected test/producer-consumer co-changes |
| 8. Detect Architectural Decay | 77–90 | Support Your Redesigns with Data; Analyze Temporal Coupling; Catch Architectural Decay; React to Structural Trends; Scale to System Architectures | **Reviewed — batch 2:** YCS-002 (architectural decay) and AR-015 (duplicate command knowledge) |
| 9. Build a Safety Net for Your Architecture | 91–104 | Know What's in an Architecture; Analyze the Evolution on a System Level; Differentiate Between the Level of Tests; Create a Safety Net for Your Automated Tests; Know the Costs of Automation Gone Wrong | **Reviewed — batch 2:** TE-011 enriched for representation-coupled fixtures, TE-015 publication-only |
| 10. Use Beauty as a Guiding Principle | 105–118 | Learn Why Attractiveness Matters; Write Beautiful Code; Avoid Surprises in Your Architecture; Analyze Layered Architectures; Find Surprising Change Patterns; Expand Your Analyses | **Reviewed — batch 2:** AR-006 enriched for expectations/patterns; YCS-002 extended to architecture boundaries |
| 11. Norms, Groups, and False Serial Killers | 121–132 | Learn Why the Right People Don't Speak Up; Understand Pluralistic Ignorance; Witness Groupthink in Action; Discover Your Team's Modus Operandi; Mine Organizational Metrics from Code | **Reviewed — batch 3:** team bias, commit-message language and process loss; no code-level signal from social indicators alone |
| 12. Discover Organizational Metrics in Your Codebase | 133–145 | Let's Work in the Communication Business; Find the Social Problems of Scale; Measure Temporal Coupling over Organizational Boundaries; Evaluate Communication Costs; Take It Step by Step | **Reviewed — batch 3:** organizational cross-boundary co-change and contributor identity/alias ambiguity; enriched YCS-002 |
| 13. Build a Knowledge Map of Your System | 147–161 | Know Your Knowledge Distribution; Grow Your Mental Maps; Investigate Knowledge in the Scala Repository; Visualize Knowledge Loss; Get More Details with Code Churn | **Reviewed — batch 3:** fragmentation and knowledge-map heuristics, not source-code defects; enriched YCS-002 |
| 14. Dive Deeper with Code Churn | 163–174 | Cure the Disease, Not the Symptoms; Discover Your Process Loss from Code; Investigate the Disposal Sites of Killers and Code; Predict Defects; Time to Move On | **Reviewed — batch 3:** code churn, integration batching, regression exposure; new YCS-003 and enriched YCS-001/YCS-002 |
| 15. Toward the Future | 175–182 | Let Your Questions Guide Your Analysis; Take Other Approaches; Let's Look into the Future; Write to Evolve | **Reviewed — batch 3:** source-aware method-level change clusters for AR-005; no speculative tooling signal |
| Appendix A1. Refactoring Hotspots | 183–186 | Refactor Guided by Names | **Reviewed — independent audit:** task-grouped hotspot refactoring guidance incorporated in AR-005; no independent signal |
| Back matter | 187 onward | Bibliography; Index | **Screened for independent signals:** bibliography provides references, not a separate defect |

The supplied book also includes early praise, foreword by Michael Feathers and acknowledgments. They are front matter, not numbered analysis chapters.

## Batch 1 — numbered chapters 1–5

**Source coverage:** five of fifteen numbered chapters fully reviewed (printed pp. 1–53, excluding intervening part title). **Created:** 1 new signal. **Substantively enriched:** 1 existing signal. **Publication-only:** 0 existing signals on this branch. **Not promoted as new signals:** 6 candidate families (4 rejected; 1 deferred to Chapters 7–8; 1 mapped to existing CC-022), detailed below.

| Chapter | Source-grounded diagnostic knowledge | Catalog decision |
| --- | --- | --- |
| 1 | Code comprehension and system evolution require more than one static snapshot; version history supplements testing, code review and static analysis. | Methodology/context, not a repository-local defect by itself. |
| 2 | A *hotspot* combines a code complexity proxy and modification frequency; high size *or* high activity in isolation can be benign (pp. 18–22). | **YCS-001** addresses an evidence-backed, consequential intersection rather than a mandatory numerical limit. |
| 3 | Analyze bounded Git history and a structural complexity proxy together; use within-repository ranking, inspect commit styles and changes over time; a hotspot is a guide, not an absolute judgment (pp. 23–33). | **YCS-001** includes baseline/window/false-positive criteria and triage, not an unconditional refactoring mandate. |
| 4 | Multiple volatile modules may indicate misplaced responsibility boundaries; `app.clj` demonstrates independently changing responsibilities and a possible split (pp. 41–45). | **AR-005** receives actual change-history/cause-of-change criteria and one publication citation. Co-change mechanisms are revisited in Chapters 7–8. |
| 5 | Uninformative names (`Helper`, `Manager`, `Util`, `Impl`) and conjunctions can suggest unclear responsibility; module name/size alone can misclassify real configuration files (pp. 47–53). | **AR-005** gains a warning about name heuristics. Names revealing wrong/insufficient meaning are already **CC-022** in the open Clean Code PR #31; cross-PR book citation pending. |

### Candidate triage and semantic deduplication

| Candidate | Disposition | Reason / next step |
| --- | --- | --- |
| Chronic high-change complex hotspot with demonstrable maintenance risk | **New YCS-001** | Combines evolution data, structural complexity and *verified consequential* change friction; it can occur in cohesive modules and does not automatically imply decomposition. Unlike AR-005, it flags cross-revision maintenance exposure, not merely mixed responsibilities. |
| Multi-responsibility module showing different reasons to change | **Enrich AR-005** | Existing core issue is insufficient functional decomposition; change histories add targeted evidence and credible counterexamples. |
| Misleading, vague or generic symbol names | **Existing CC-022 (PR #31)** | The same readability mechanism; do not create a duplicate or copy open-branch files into this PR. Add source citation to owner once branch is integrated / appropriate synchronized follow-up. |
| Large classes/files without observed active change cost | **Rejected** | Book explicitly distinguishes cold stable code from active hotspots; size is a heuristic, not a defect. |
| Frequently edited configuration/build files | **Rejected** | Expected updates or generated changes alone do not demonstrate harmful complexity. Investigate actual hidden logic or change risk first. |
| Mandating Code Maat, D3, CSV visualization or a specific ranking threshold | **Rejected** | Tools and numerical heuristics are methods, not a code-level antipattern. |
| Co-changing modules as a standalone defect in Chapter 4 | **Deferred** | Need the explicit logical/temporal coupling mechanics from Chapters 7–8 and cross-catalog check before deciding whether a separate signal is justified. |
| Recommending refactoring solely because a hotspot, name suffix or conjunction was detected | **Rejected** | Context, cohesive intent, safe modernization and actual value govern remediation; the book recognizes false positives. |

### Modified signal inventory

- **New:** `signals/code-forensics/YCS-001.md` — persistent high-churn complex code with verifiable change friction; book chapters 2–3.
- **Enriched:** `signals/architecture/AR-005.md` — diagnosis using separate causes of historical change and misleading catch-all module names; book chapters 4–5.
- **Publication-only:** none (not counting the newly created signal's mandatory citation).
- **Pending cross-PR attribution:** `CC-022` in open PR #31; first-edition book chapter 5.


## Batch 2 — numbered chapters 6–10

**Source coverage:** 10 of 15 numbered chapters reviewed (printed pp. 55–118 in this batch). **New:** 1 (`YCS-002`). **Substantively enriched:** 4 existing signal documents (`YCS-001`, `AR-015`, `TE-011`, `AR-006`). **Supporting Publications only:** 1 (`TE-015`). **Not promoted:** 8 rejected standalone candidates; reasons below. All six affected signal records carry the book in canonical `supportingPublications` metadata. No existing signal IDs, original sources, or legacy IDs were replaced.

| Chapter | Actual book evidence and nuance | Implementation / semantic decision |
| --- | --- | --- |
| **6 — Complexity Trends** (pp. 55–64) | Indentation and its mean/spread/max are cheap *proxies* for reasoning complexity; trend curves distinguish increasing complexity, simplifying refactors and stable code. The Hibernate `Configuration.java` example shows increasing total complexity can coexist with declining average indentation. Large formatter changes can corrupt cross-revision comparisons; flat language constructs may hide complexity. | **YCS-001 enriched**: compare comparable history windows and actual structural difficulty; do not promote indentation metrics, standard deviation, LOC growth, or code shape to unconditional defects. |
| **7 — Cooperative Witness** (pp. 67–76) | A change may require updates in modules with no static import dependency, for example `FuelInjector`, `Engine` and `Diagnostics`. Historical co-changes reveal *temporal coupling*. The book explicitly contrasts expected unit/test coupling, copy-paste, inadequate encapsulation and legitimate producer/consumer responsibilities. | **New YCS-002** when an **implicit assumption** repeatedly forces risky/disproportionate synchronized changes across intended boundaries. Mere pairwise co-change does not qualify. General decision-log advice is methodological and not independently a code-defect signal. |
| **8 — Architectural Decay** (pp. 77–90) | Code Maat's `core.clj` and `app.clj` often changed together because command-line argument knowledge crossed a boundary (pp. 79–81). Across Craft.Net periods, new coupling from `MinecraftServer` to unrelated architectural parts may indicate accumulated responsibilities (pp. 85–89). Commit-level coupling misses multi-commit tasks and renames; group by logical changes where warranted. Source warns count of coupled modules alone is insufficient. | **YCS-002** carries causal cross-boundary diagnosis and trend/evidence gates; **AR-015 enriched** with repeated command-option knowledge detected through shared diffs. No general rule that all co-changes violate architecture. |
| **9 — Architecture Safety Net** (pp. 91–104) | Aggregate code/test coupling can be *healthy*, especially for unit tests; distinguish system-level test infrastructure and data representations. The author's end-to-end fixtures had to be repeatedly rewritten when a noncontractual data format changed (pp. 96–100). Test code can consume more maintenance than application code, but change-count ratios are not proof. Coverage is a diagnostic prompt, not a numerical quality guarantee (p. 97). Code duplication and duplicated **domain knowledge** are different (pp. 102–103); failing test suites may lose credibility. | **TE-011 enriched** for higher-level fixtures tightly tied to internal data formats; protect stable observable requirements while centralizing only incidental fixture knowledge. **TE-015 publication-only** for the source's explicit caution about high-score coverage and percentage interpretation; not a claim the author studied assertion inflation. No automatic signal for high code/test ratio, failing tests, or any similar-looking fixture. |
| **10 — Beauty / Architecture** (pp. 105–118) | Consistent error-handling, IPC and data-access patterns lower comprehension costs (pp. 107–109). In pipes-and-filters/layered projects, co-change between supposedly independent stages is a **lead** to investigate against the architecture's principles (pp. 109–116). The misreported `hg` command option is a one-off bug in an example, not an independent recurring Iron Bro signal. The source explicitly treats patterns as context-dependent guides, including microservices (pp. 116–118). | **AR-006 enriched** with evidence-oriented checks for genuine inconsistent responsibility patterns. **YCS-002** also cites Chapter 10 for hidden cross-layer change obligations. Do not mandate uniformity, one architectural pattern or perfectly independent services. |

### Batch 2 candidate deduplication and exclusions

| Candidate / source theme | Decision | Rationale |
| --- | --- | --- |
| Hidden change obligation across an architecturally intended independent boundary | **New YCS-002** | Distinct from merely scattered business policy (RG-CS-012 on PR #30) and independent-release coordination (CC-052 on PR #31): the failure mechanism is an *implicit contract or shared assumption* that forces unanticipated changes even within one release unit. |
| Persistently increasing indentation complexity of an active hotspot | **Enrich YCS-001** | Evolutionary risk and actual maintenance cost already govern this signal; raw indentation statistics do not independently prove a problem. |
| Duplicated command-option or representation knowledge across components | **Enrich AR-015** | Same independently edited fact; history-based co-changes make existing duplicate-knowledge diagnosis more actionable. Avoid a second finding under YCS-002 for the same cause. |
| System-level test scripts pinned to private input/data layout | **Enrich TE-011** | Same implementation-coupled test mechanism; historical co-change helps diagnose noncontractual fixture duplication. |
| Unjustified variation across equivalent architecture responsibilities | **Enrich AR-006** | Better investigation criteria for existing architectural inconsistency, not a separate 'beautiful code' style rule. |
| Coverage score treated as a target independent of its inspection value | **Existing TE-015, publication only** | Author addresses numerical coverage, inspection of uncovered paths and gamification; does not document a new independent implementation flaw. |
| Indentation depth / code shape as a standalone antipattern | **Rejected** | Heuristic is language/style sensitive and requires code/context investigation. |
| Co-change score or same-commit overlap automatically proving an unsafe dependency | **Rejected** | Commits represent a noisy sampling unit; co-change may be coincidental or appropriate. |
| Unit and unit-test modifications in the same commit | **Rejected** | Expected regression-maintenance behavior; not an architecture defect by itself. |
| Producer and consumer of an explicit protocol changing together | **Rejected** | Can be legitimate coordinated contract evolution; require demonstrated hidden avoidable change obligation. |
| System-level test change ratio alone exceeding an invented threshold | **Rejected** | Changes may reflect healthy coverage development or deliberate test refactoring; no universal threshold is supported. |
| All duplicated test lines require shared abstraction | **Rejected** | Distinct domain scenarios can reasonably repeat code; book explicitly separates knowledge duplication from similar text. |
| Aesthetically different syntax, names or deviation from a prescribed architecture pattern | **Rejected** | Context-specific architectural expectations and material cognitive/maintenance cost are required. |
| Misleading example error text omits `hg` among supported parsers | **Rejected** | An example of an individual code bug, not a generalizable signal beyond existing contracts/consistency checks. |

### Cross-PR overlap, source attribution and follow-ups

- `RG-CS-012` **Shotgun Surgery** in open PR #30 captures dispersed implementation of one business rule. Chapter 7's copy-paste and Chapter 8's repeated edits could provide an additional relevant publication citation *where the same rule is scattered*. Avoid copying unmerged sibling signal files into this PR; record as an integration follow-up.
- `CC-052` **Repeated Co-Changes Cross Independent Component Release Boundaries** lives in the Clean Code 2nd-edition changes already merged into parent PR #31, not in this PR's `master` base. Add a Chapter 7–8 publication to that existing signal when its owner is integrated and the same independent-release mechanism is actually supported. No new 'release co-change' signal created here.
- `CC-022` naming follow-up from batch 1 remains pending on PR #31; no duplicate naming signal created here.
- `AR-005` already received book Chapters 4–5 in batch 1; chapter 8's same multi-reason module changes remain covered, no additional ID.
- The paper bibliography, test-automation methodology and the author's anecdotal numerical examples are not treated as independent empirical evidence about unrelated production repositories.

### Files changed in batch 2

- **New:** `signals/code-forensics/YCS-002.md`.
- **Substantively enriched:** `signals/code-forensics/YCS-001.md`, `signals/architecture/AR-015.md`, `signals/testing/TE-011.md`, `signals/architecture/AR-006.md`.
- **Publication-only:** `signals/testing/TE-015.md`.
- **Coverage tracking:** this document; same PR and branch.

### Validation after batch 2

- **Connector-backed checks on final batch-2 branch:** six batch-2 signal files passed required section, unique ID, author attribution, allowed category, required publication, and preservation-of-legacy-ID checks. The previously changed `AR-005` was structurally checked in batch 1 and was not modified in batch 2.
- **Diff scope:** exactly eight expected files on PR #55 (seven signal files across both batches and this one analysis tracker), with no unrelated app, API, contract or database changes.
- **GitHub commit status API:** no status checks reported for the batch-2 HEAD; this is **not** a passing CI result.
- **Executable checks:** attempting `git ls-remote` from the execution container failed because `github.com` DNS was unavailable. No npm lint, test, formatting, build or schema execution is claimed.
- **Next source batch:** Chapters 11–15; Appendix A1 and final cross-branch/source review remain separately pending.

## Batch 3 — numbered chapters 11–15

**Source coverage:** all **15 of 15** numbered chapters reviewed. **New:** 1 signal (`YCS-003`). **Existing records substantively enriched:** 3 (`YCS-001`, `YCS-002`, `AR-005`). **Publication-only:** 0. **Ten additional candidate families rejected** as standalone signals, mapped in the table below. Appendix A1, bibliography and final independent/source validation are **not** yet complete.

| Chapter | Source-specific finding and limitation | Catalog decision |
| --- | --- | --- |
| **11 — Norms, Groups, and False Serial Killers (printed pp. 121–132)** | Pluralistic ignorance and groupthink affect decision making; the book recommends independent challenges, multiple perspectives and evidence. The commit-message word-cloud example identifies a team spending more effort on test maintenance than expected (pp. 129–131), but the author explicitly describes the method as a discussion heuristic, *not scientific measurement*. | **No new signal.** Social bias and distribution of work are not by themselves repository-diagnosable harmful implementation choices. Chapter 9's actual test coupling is already represented by TE-011 and the book's earlier analysis. |
| **12 — Discover Organizational Metrics in Your Codebase (printed pp. 133–146)** | Author count per file, same-day co-changes and the roles of developers can support investigation into hidden cross-team coordination costs. Hibernate's `AbstractEntityPersister` example combines hotspot and same-day co-change evidence, then shows how the author alias `Eric Dalquist` / `edalquist` **changes the apparent primary contributor** (pp. 139–144; comparison table on printed p. 144). Main-owner estimates based on added lines or commits are uncertain and must be checked with the team. | **YCS-002 enriched** with ownership/alias verification *after* a code-level cross-boundary mechanism has been confirmed; no blanket signal for parallel authorship, team distance, or Conway's Law. |
| **13 — Build a Knowledge Map of Your System (printed pp. 147–161)** | Fractal figures classify different author-contribution distributions (figure on printed p. 151). The Scala knowledge map (figure p. 154) helps locate collaborators; the abandoned-code visualization (figure p. 160) estimates knowledge exposure after a developer's departure. The author expressly warns against using these measures to judge individual programmers (p. 161). | **YCS-002 enriched** with contributor-fragmentation context and explicit exceptions. No standalone code-quality signal from multi-author ownership, presumed skill, absence of a historical contributor, or a knowledge map's color. |
| **14 — Dive Deeper with Code Churn (printed pp. 163–174)** | Churn graphs reveal potential workflow risks, but the large Code Maat spike (printed pp. 165–166) was a **static test-log fixture**. Repeated deadline-aligned mainline spikes can reflect parallel feature branches merged in batches, leaving separately tested features' interactions unverified (pp. 166–168). Combining Craft.Net's change coupling and added/deleted lines prioritizes substantial evolving dependencies (figure printed p. 170, table printed p. 171). Absolute vs. relative churn is a disputed predictor; the book compares contrasting research and warns about generated code, refactoring, renames and reordering (pp. 172–174). | **New YCS-003**, only for a demonstrably missing **combined-revision verification** with a credible cross-feature interaction. **YCS-001 enriched** for churn/complexity triage, historical branch bias and false positives. **YCS-002 enriched** for comparing coupling to substantive changed-line volumes. |
| **15 — Toward the Future (printed pp. 175–182)** | The author recommends beginning with hotspots, then temporal dependencies, churn and team context as needed, *not* enforcing a universal metric. He describes Michael Feathers's **method-level temporal coupling** as a way to discover separate responsibilities inside a class (pp. 178–179). Developer networks, code-reading recommendations and live IDE warning prototypes are directions for future tooling, not proof that existing tools are defective. | **AR-005 enriched** with method-level change clusters as corroborating evidence for independent reasons to change. No new signal requiring Code Maat, developer-network visualization, surveillance of editing sessions or a particular refactoring tool. |

### New and enriched record mapping

| Record | Why changed | What the agent must investigate |
| --- | --- | --- |
| **New YCS-003 — Parallel Changes Integrated Without Combined Behavior Verification** | Chapter 14's branch-convergence case creates a distinct, repository-visible verification gap. | The actual combined source revision and release/test gate, applicable cross-component behavior, whether a merge queue/integration/release candidate was **meaningfully tested** before delivery, and whether separate green branch runs fail to establish the required interaction. |
| **YCS-001 — Persistent High-Churn Complexity Hotspot** | Chapter 14 refines historical modification-frequency signals and demonstrates false-positive churn from static fixtures. | Both change exposure and present source-level maintainability friction, not an automatic conclusion from LOC or churn thresholds; compare absolute and relative measures only as informative alternative heuristics. |
| **YCS-002 — Hidden Cross-Boundary Change Dependency** | Chapters 12–14 link real co-change, organizational coordination and uneven revision volumes. | First establish a specific implicit contract or misplaced dependency; use owner distribution, alias-normalized history and change size **only to understand the cost and choose investigation priority**, not to rate people. |
| **AR-005 — Insufficient Functional Decomposition** | Chapter 15's method-level temporal coupling is additional evidence for separating genuinely distinct responsibilities. | Actual method/function clusters, recurring independent reasons to change, stable ownership boundaries, material test/maintenance impact and safe extraction options. |

### Candidate families not promoted as independent signals (10)

| Candidate or heuristic | Decision / reason |
| --- | --- |
| Social groupthink, pluralistic ignorance or ineffective brainstorming | **Rejected as a signal** — team discussion/decision practice, without a specific repository-visible bad engineering decision; do not turn a broad cultural observation into a code finding. |
| Commit-message word clouds showing many `Fix` or `Test` tokens | **Rejected** — author's own discussion aid, highly sensitive to commit vocabulary and naming; not proof of poor tests or quality. |
| Many authors editing one hotspot | **Rejected** — risk-ranking evidence only; turnover and parallel contribution are legitimate, and cannot establish a bad code construct. |
| Cross-team temporal co-change without an implicit violated implementation boundary | **Existing YCS-002 only if independently proven** — communication inconvenience or different time zones cannot by themselves establish a defective design. |
| Low estimated code ownership or departure of an expert | **Rejected** — may help prioritize knowledge transfer and tests, but a historical attribution proportion is not a code-level defect or proof that no current maintainer understands the software. |
| Absolute versus relative churn as a required universal standard | **Rejected** — source reports conflicting research and contextual trade-offs; both are analysis methods. |
| Churn spike, growth or large deletion count automatically equals defects | **Rejected** — test fixtures, refactorings, formatting and branch strategy distort metrics; needs actual source-code risk. |
| Every feature branch must run the same full test suite on every commit | **Rejected** — YCS-003 requires *appropriate combined-revision assurance before consequential delivery*, not compulsory full-suite validation on every intermediate change. |
| Methods that happen to change on the same day must move into one class | **Existing AR-005 only if separate responsibilities are demonstrated** — method-level change analysis is a clue, not a mechanical SRP proof. |
| Author contribution maps as productivity scores / mandatory individual surveillance | **Rejected** — source explicitly cautions against using the analysis to evaluate individuals; also not a source-code defect. |

### Cross-catalog overlap and ownership

- **PR #31: CC-023** covers a specific consequential behavior without adequate regression protection; **YCS-003** is narrower in one dimension and broader in another: the *combined branch/artifact's integration gate* is absent even when each branch has meaningful focused tests. Report only the actual missing assurance.
- **TE-004** covers absence of usable focused/full testing tiers; **TE-005** covers silent omission of eligible tests; **CI-009** covers local-CI validation disparity. These are different mechanics and do not require a new copy or edit here.
- **PR #30: RG-CS-010 Divergent Change** and existing **AR-005** both concern responsibilities inside one module; Chapter 15's method-cluster evidence is attributed to **AR-005** on this branch. Do not transplant a draft RG-CS record just to add a bibliography link.
- **YCS-001 and YCS-002** remain metrics-assisted *investigations*: no direct issue classification from a contributor count, commits/day, knowledge-map color, churn percentage or team affiliation.
- The first edition's findings on predictors describe the cited research populations, **not** verified defect rates in a specific Iron Bro user repository.

### Batch 3 changed-file inventory

- **Created:** `signals/code-forensics/YCS-003.md`.
- **Substantively enriched with structured book publication entries:** `signals/code-forensics/YCS-001.md`, `signals/code-forensics/YCS-002.md`, `signals/architecture/AR-005.md`.
- **No publication-only changes.**
- **Audit:** this `ANALYSIS.md`; no backend, DB, API, MCP or UI source changes.

### Validation after batch 3 (December 2, 2026)

- **Connector-backed structural audit:** all 8 modified/added signal records across PR #55 passed ID uniqueness, required Problem/Consequences/Detection/Remediation/Exceptions sections, valid curated categories, book citation in `supportingPublications`, attribution values and preservation of existing `legacyId` metadata.
- **Chapter coverage:** the analysis tracker has an explicit Reviewed decision for each of the 15 numbered chapters; the last 5 numbered chapters were source-read in this batch. The appendix and bibliography remain open.
- **Diff scope:** exactly **9 changed paths** versus `master`: 3 new YCS signals, 5 enriched canonical signals and this chapter audit; no backend/API/DB/MCP changes.
- **Executable workspace validation:** still **not completed**. A repeat `git ls-remote https://github.com/KiT-Maverik/iron-bro.git HEAD` in the execution container failed DNS resolution for `github.com`; GitHub connector checks are not a replacement for full lint/schema/build/tests.
- **Readiness:** keep this PR Draft and unmerged pending appendix reading, independent semantic/source attribution review and executable validation.

### Remaining work after the numbered chapters

- [ ] Read **Appendix A1 — Refactoring Hotspots** (printed pp. 183–186): distinguish new mechanism from Chapter 15 method clustering and existing decomposition signals.
- [ ] Screen the bibliography for *actually used* primary publications, without claiming they were all independently read.
- [ ] Cross-PR semantic and attribution audit before Ready for Review.
- [ ] Check full repository build/lint/tests in an executable checkout; connector-level signal-structure validation is not equivalent.

### Open items and validation

- [x] Chapters 6–10 (source-read, mapped, implemented and attribution tracked).
- [x] Chapters 11–15 (source-read, mapped and committed; 15/15 main chapters).
- [ ] Appendix A1 and bibliography screening.
- [ ] Reconcile book attribution for `CC-022` after the owner PR is integrated or an appropriate integration strategy is chosen.
- [x] Revisit temporal coupling / change clusters against Chapters 7–8 and active sibling PRs; new YCS-002 scoped to distinct hidden contract mechanism, with sibling attribution follow-ups retained.
- [ ] Independent editorial and semantic deduplication pass across the complete book and concurrent PRs.
- [ ] Full executable repository lint/schema/build/test checks (not claimed completed through GitHub-file access alone).
- [ ] Final source-publication attribution and coverage audit.

**No book PDF or copyrighted chapter text is committed.** The audit records only brief source-grounded summaries, locations and editorial decisions.

## Independent editorial review — 2026-12-02

All eight signal records were checked against the Iron Bro knowledge contract, applicable taxonomy and metadata, their diagnostic mechanisms, and relevant current-catalog overlaps. New publication descriptions were aligned with the publisher's first-edition contents. All five existing signals were reconciled with concurrent master changes rather than overwriting them.

### Appendix A1 and bibliography

- **Appendix A1, Refactoring Hotspots (pp. 183–186):** the task-oriented grouping and responsibility-extraction exercise in the `SessionFactoryImpl` example provides diagnostic and remediation context for **AR-005**. Verify actual independent reasons to change; small reversible, behavior-preserving refactorings matter more than file size, naming or class count. IDE display settings, wishful class sketches and hotspot scores are not standalone code defects.
- **Bibliography/index (pp. 187 onward):** reference material, not standalone code-level findings. Bibliographic entries were not treated as independent verification of the papers or books they cite; those require a separate primary-source analysis.
- **Source:** Adam Tornhill, *Your Code as a Crime Scene* (first edition, March 2015), ISBN 9781680500387; https://pragprog.com/titles/atcrime/your-code-as-a-crime-scene/. First-edition chapter/appendix mapping checked against the available text and official publisher content. Older, unrelated citations in enriched signals were preserved rather than silently re-certified.

### Catalog boundaries

- **YCS-001:** complexity, size and churn indicate where to inspect, not a defect. AR-005 focuses on distinct reasons to change and insufficient decomposition.
- **YCS-002:** co-change requires a confirmed hidden architectural contract; AR-015 focuses on competing sources of truth, RG-CS-012 on scattered policy updates and CC-052 on release coordination.
- **YCS-003:** the *combined revision* must receive proportionate validation; distinct from weak individual tests, local/CI differences or missing test discovery.
- **AR-005, AR-006, AR-015, TE-011, TE-015:** retain their distinct existing mechanisms, authorship and accumulated publications; source history and percentages are investigation tools.

### Validation limits

Metadata, required sections, unique IDs, taxonomy values and all existing master bibliography entries were verified programmatically for eight signals. Actual repository CLI tooling (`npm ci`, formatting, lint, tests) **was not run**, because this GitHub-connector workflow does not provide a checkout or package execution. Independent CI execution remains necessary.
