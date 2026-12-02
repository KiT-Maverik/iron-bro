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
| 6. Calculate Complexity Trends from Your Code's Shape | 55–64 | Complexity by the Visual Shape of Programs; Learn About the Negative Space in Code; Analyze Complexity Trends in Hotspots; Evaluate the Growth Patterns; From Individual Hotspots to Architectures | Pending — batch 2 |
| 7. Treat Your Code As a Cooperative Witness | 67–76 | Know How Your Brain Deceives You; Learn the Modus Operandi of a Code Change; Use Temporal Coupling to Reduce Bias; Prepare to Analyze Temporal Coupling | Pending — batch 2 |
| 8. Detect Architectural Decay | 77–89 | Support Your Redesigns with Data; Analyze Temporal Coupling; Catch Architectural Decay; React to Structural Trends; Scale to System Architectures | Pending — batch 2 |
| 9. Build a Safety Net for Your Architecture | 91–103 | Know What's in an Architecture; Analyze the Evolution on a System Level; Differentiate Between the Level of Tests; Create a Safety Net for Your Automated Tests; Know the Costs of Automation Gone Wrong | Pending — batch 2 |
| 10. Use Beauty as a Guiding Principle | 105–116 | Learn Why Attractiveness Matters; Write Beautiful Code; Avoid Surprises in Your Architecture; Analyze Layered Architectures; Find Surprising Change Patterns; Expand Your Analyses | Pending — batch 2 |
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

### Open items and validation

- [ ] Chapters 6–10 (next batch, no premature conclusions from chapter titles).
- [ ] Chapters 11–15.
- [ ] Appendix A1 and bibliography screening.
- [ ] Reconcile book attribution for `CC-022` after the owner PR is integrated or an appropriate integration strategy is chosen.
- [ ] Revisit temporal coupling / change clusters against Chapter 7–8 evidence and active sibling PRs.
- [ ] Independent editorial and semantic deduplication pass across the complete book and concurrent PRs.
- [ ] Full executable repository lint/schema/build/test checks (not claimed completed through GitHub-file access alone).
- [ ] Final source-publication attribution and coverage audit.

**No book PDF or copyrighted chapter text is committed.** The audit records only brief source-grounded summaries, locations and editorial decisions.