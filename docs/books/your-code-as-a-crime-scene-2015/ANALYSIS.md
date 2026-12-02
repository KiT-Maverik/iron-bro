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
| 11. Norms, Groups, and False Serial Killers | 121–132 | Learn Why the Right People Don't Speak Up; Understand Pluralistic Ignorance; Witness Groupthink in Action; Discover Your Team's Modus Operandi; Mine Organizational Metrics from Code | Pending — batch 3 |
| 12. Discover Organizational Metrics in Your Codebase | 133–145 | Let's Work in the Communication Business; Find the Social Problems of Scale; Measure Temporal Coupling over Organizational Boundaries; Evaluate Communication Costs; Take It Step by Step | Pending — batch 3 |
| 13. Build a Knowledge Map of Your System | 147–161 | Know Your Knowledge Distribution; Grow Your Mental Maps; Investigate Knowledge in the Scala Repository; Visualize Knowledge Loss; Get More Details with Code Churn | Pending — batch 3 |
| 14. Dive Deeper with Code Churn | 163–174 | Cure the Disease, Not the Symptoms; Discover Your Process Loss from Code; Investigate the Disposal Sites of Killers and Code; Predict Defects; Time to Move On | Pending — batch 3 |
| 15. Toward the Future | 175–182 | Let Your Questions Guide Your Analysis; Take Other Approaches; Let's Look into the Future; Write to Evolve | Pending — batch 3 |
| Appendix A1. Refactoring Hotspots | 183–186 | Refactor Guided by Names | Pending — separately track after the numbered chapters |
| Back matter | 187 onward | Bibliography; Index | Pending reference screening; these are not additional substantive chapters |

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

### Open items and validation

- [x] Chapters 6–10 (source-read, mapped, implemented and attribution tracked).
- [ ] Chapters 11–15 (next five-chapter batch).
- [ ] Appendix A1 and bibliography screening.
- [ ] Reconcile book attribution for `CC-022` after the owner PR is integrated or an appropriate integration strategy is chosen.
- [x] Revisit temporal coupling / change clusters against Chapters 7–8 and active sibling PRs; new YCS-002 scoped to distinct hidden contract mechanism, with sibling attribution follow-ups retained.
- [ ] Independent editorial and semantic deduplication pass across the complete book and concurrent PRs.
- [ ] Full executable repository lint/schema/build/test checks (not claimed completed through GitHub-file access alone).
- [ ] Final source-publication attribution and coverage audit.

**No book PDF or copyrighted chapter text is committed.** The audit records only brief source-grounded summaries, locations and editorial decisions.