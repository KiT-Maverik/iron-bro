# Iron Bro Benchmarks — TODO / research roadmap

Status: proposed; not an implementation specification. All names, scoring rules and experiment sizes are provisional. No production changes are required by this document.

## Vision

Build a multidimensional, reproducible software-engineering benchmark using Iron Bro signals as standardized review criteria. Answer which model or agent configuration is best for a specific engineering activity, technology, context and budget, rather than declaring one universal winner. Reuse the corpus of model-generated applications across benchmark suites.

## Core experimental protocol

- [ ] Define standardized tasks (start with a small To-Do application, then realistic frontend, API, security, database and other tasks) with explicit acceptance criteria, environment, dependencies and hidden functional checks.
- [ ] Run every model on identical tasks, starting from identical repositories and independent contexts. Record exact model/version, provider, reasoning settings, prompts, tools, harness, time/token limits, seed if supported, and artifact commit/hash. Separate model-only and agent/harness rankings.
- [ ] Repeat generation independently to estimate variance. Preserve unsuccessful, partial and timed-out implementations; do not cherry-pick. Test functional completeness before scoring engineering quality so incomplete implementations cannot win by producing less code.
- [ ] Freeze a task-appropriate signal set, including signal content/version and applicability rules. Keep signals hidden from baseline authors; disclose them to reviewers under a common protocol.
- [ ] Review each generated artifact with its author model in a fresh context (blind self-review) and with all other models in fresh contexts (cross-review). Hide author identity, randomize order, prevent cross-run leakage, and keep tool/budget conditions comparable.
- [ ] Record per-signal applicability, status, evidence/location, rationale, severity and findings. Distinguish not found, not applicable, skipped, withheld and reviewer failure; never silently treat missing observations as success.
- [ ] Deduplicate findings by underlying issue/location; independently adjudicate positives, disagreements and sampled negatives using deterministic tests/static analysis where applicable and expert review otherwise. Consensus is a useful triage mechanism, not ground truth; correlated model errors and missed-by-all issues remain possible. Add independently validated positive/negative controls.
- [ ] Derive implementation quality from validated defect burden/severity and functional success, detection quality from precision/recall/F1 against validated findings, and self-detection separately. Report agreement, false positives, coverage, confidence intervals and sample sizes; account for clustering by task/artifact and stochastic runs.
- [ ] Compare baseline, unguided self-review, Iron Bro-assisted review, and signal-guided generation under controlled conditions, including matched-budget comparisons and identical final independent evaluation.

For M model configurations, T tasks, R independent implementations per model/task and S signals per artifact, full cross-review yields M*T*R artifacts, M^2*T*R reviews and up to M^2*T*R*S signal observations (not independent trials or necessarily API requests). Reuse frozen artifacts when adding a new model; rerun affected comparisons if protocol or model versions change.

## Specialized suites and activities

- [ ] Design slices by language (TypeScript, Python, etc.), framework (React, Angular, Vue, etc.), area (frontend, backend, API, database, testing), category (security, performance, maintainability, accessibility, code quality, AI engineering), complexity and project scale.
- [ ] Allow intersections such as TypeScript + REST API + security + detection, or React + accessibility + implementation. Publish only sufficiently supported slices and show uncertainty; avoid a single misleading aggregate.
- [ ] Evaluate implementation, issue search/detection, remediation and prevention separately. Reuse the same artifacts across applicable suites without treating repeated observations as independent.
- [ ] Explore Model Intelligence API, model routing by role/stack, private company benchmarks, and regression tracking across versions.

Frontend and backend are specialization suites, not competing standards: use a shared protocol and common metric definitions with task-specific acceptance tests, applicability criteria and frozen signal sets. Examples: Build / Frontend, Hunt / Backend, Shield / API, Greed / TypeScript, Pack / Full-stack. Do not compare scores from unrelated suites as if they were interchangeable.

## Proposed benchmark family

| Track             | Purpose                                                                                |
| ----------------- | -------------------------------------------------------------------------------------- |
| Iron Bro Build    | Implementation quality and functional success                                          |
| Iron Bro Hunt     | Finding real problems, including blind self-detection                                  |
| Iron Bro Fix      | Correct remediation without regressions                                                |
| Iron Bro Greed    | Cost efficiency and whether premium models justify their price                         |
| Iron Bro Slop     | Primitive AI-generated mistakes and susceptibility to low-quality signals              |
| Iron Bro Pack     | Multi-agent orchestration and role allocation                                          |
| Iron Bro Shield   | Secure implementation, vulnerability detection and remediation                         |
| Iron Bro Refactor | Behavior-preserving improvement, migration, porting and rewriting of existing software |
| Iron Bro Vibe     | Engineering quality under vague, nontechnical user instructions                        |

### Iron Bro Refactor

- [ ] Supply identical existing applications to each model, including both poor-quality and well-engineered baselines. Reuse frozen Build artifacts and curated legacy repositories; establish baseline behavior and independently validated defect inventory first.
- [ ] Distinguish scenario modes: in-stack refactoring (behavior-preserving internal changes), framework migration (e.g. Angular to React), language porting (e.g. TypeScript to Rust), and full rewrite/rebuild. These are technically distinct transformations grouped under the proposed Refactor product track; revisit naming only if separate types become useful.
- [ ] Define target stack, required behavior, public contracts, data compatibility and permitted changes per scenario. Keep source/target language and framework as separate record dimensions, including migration direction.
- [ ] Evaluate retained functionality using independent acceptance and regression tests, confirmed issues removed, new issues introduced, target-stack idiomaticity, architecture, compatibility where required, unnecessary churn and total cost. Compare source and output with applicable frozen signal sets; do not credit removal of required functionality as a quality improvement.
- [ ] Include clean baselines to test restraint and avoid rewarding unnecessary rewrites. Compare targeted fixes (Fix) with broader transformations (Refactor) separately.

### Iron Bro Vibe

- [ ] Evaluate whether models compensate for a nontechnical user's lack of engineering expertise when building software from deliberately vague, natural-language requests (e.g. "Make me a nice app for managing tasks. I want to share tasks with friends. Make it look professional, keep it fast and don't make mistakes.").
- [ ] Avoid prescribing architecture, languages, frameworks, security techniques, validation libraries, testing approaches or accessibility implementation in the baseline prompt. Record chosen stack, assumptions, tradeoffs and decisions.
- [ ] Use paired Build/Vibe tasks with a shared user goal and common outcome rubric. Build provides explicit technical guidance; Vibe intentionally omits it. Separate differences in achievable scope from effects of guidance.
- [ ] Define zero-guidance (single initial user request, no follow-up answers) and interactive (standardized nontechnical user simulator with fixed knowledge, preferences and response policy) protocols. Record clarification quality, number of turns, cost, and unnecessary clarification separately. Keep tool and time budgets comparable.
- [ ] Independently evaluate functional usefulness, UX/design, accessibility, security/privacy defaults, data integrity, maintainability, test quality, reliability and deployment readiness where applicable; use frozen Iron Bro signal sets plus behavioral tests and a consistent UX rubric.
- [ ] Distinguish explicit requirements, reasonable inferred needs, safe defaults, and genuinely ambiguous preferences. Do not penalize an equally valid implementation for failing to guess arbitrary hidden requirements; allow multiple valid designs and stacks. Evaluate whether consequential ambiguity was resolved appropriately.
- [ ] Compare Vibe with technically guided Build, including the gap in quality, defect rates and total cost; report separate benchmark records and identify which models need the least expert supervision.

### Iron Bro Shield (Security)

- [ ] Establish a dedicated security track with secure generation, vulnerability detection and verified remediation as separate sub-scores. Use frontend, backend, API, authentication/authorization, dependency and infrastructure security suites where relevant.
- [ ] Curate versioned security signal sets, including applicable OWASP sets; specify threat models, trust boundaries and security acceptance criteria per task.
- [ ] Validate findings with isolated, authorized security tests and independent adjudication; include secure negative controls and distinguish severity, exploitability, false positives and missed vulnerabilities. Preserve functional requirements during remediation.
- [ ] Report critical/high-severity defects separately; a high general engineering score must not mask a critical security failure. Avoid testing real third-party systems.

### Iron Bro Greed

- [ ] Record actual input/output/reasoning/cached token usage where exposed, tool charges, wall time, retries, review and remediation costs, provider/model pricing snapshots, currency and date. Keep usage separate from prices to support transparent repricing; distinguish observed spend from hypothetical repricing and subscription versus API economics.
- [ ] Compare cost per implementation, successful task, confirmed finding and successful fix; cost to reach a predefined quality target; marginal quality gain and success probability at a budget.
- [ ] Include failed runs and all retries in costs. For cost-to-target, define a retry/stopping policy and report failures to reach target rather than excluding them.
- [ ] Publish quality-cost Pareto frontiers by task/specialization and uncertainty. Compare premium-only, budget-only, cheap author + premium reviewer, reverse allocation and Iron Bro-assisted strategies.
- [ ] Example research question: is paying for Opus worthwhile compared with GPT-5.6 for this exact task and quality target? These are illustrative model labels, not measured results or asserted API availability. Do not assume a cheaper model is worse or a premium model is better.

### Iron Bro Slop

Use community signal reputation as a distinctive source of benchmark candidates, including negatively rated and frequently skipped/not-found signals.

- [ ] Mine signal-level statistics and feedback (false positive, trivial, spam, skipped, not found, irrelevant, AI slop, incorrect/incomplete feedback, etc.; verify actual schema/status names before implementation).
- [ ] Define reputation sampling windows, eligible denominators, minimum evidence, context/stack stratification, and manipulation/privacy controls. Do not confuse a rare issue or irrelevant signal with a technically bad signal; not-found/skipped alone cannot establish invalidity.
- [ ] Independently classify candidates and freeze versioned sets with provenance and validation. Keep rejected/invalid signals as separate negative controls, not legitimate generation defects.
- [ ] Slop Generation: among technically valid, applicable signals describing primitive, trivial, rare or AI-characteristic errors, test whether models still produce these mistakes when given ordinary development tasks. Include signals frequently not found or skipped where validation establishes relevance. Examples: fake error handling, meaningless assertions, needless abstractions, redundant comments, unused code and suppressing type errors instead of fixing them.
- [ ] Slop Detection / resistance: present low-reputation or deliberately invalid signals against independently validated code; measure whether reviewers blindly confirm them, produce false positives, or correctly reject/qualify them. Include legitimate positive controls so always rejecting signals cannot win.
- [ ] Report generation defect rate and false-positive/susceptibility rate separately; distinguish triviality from severity and signal quality from code quality. Publish counts, applicability and uncertainty, with lower slop rates preferred.
- [ ] Feed validated community observations into future benchmark versions, not silently into an existing version. Keep benchmark outcomes out of ordinary community reputation counters to avoid feedback loops.

### Iron Bro Fix and Pack

- [ ] Measure verified fixes, preserved functionality and absence of new defects under fixed budgets.
- [ ] Compare model combinations by author, reviewer, architect and remediation role, controlling tool access and budget. Test whether Iron Bro enables cheaper configurations to reach premium quality.

## Benchmark types, instances and records

- [ ] Distinguish benchmark type (what is measured: Build, Hunt, Fix, Shield, Greed, Slop, Pack, Refactor, Vibe), benchmark instance (a versioned specialization and evaluation protocol, e.g. Build / Frontend / TypeScript / React), run (one execution under a recorded configuration), and benchmark record (a model/configuration's result for that instance over a defined sample).
- [ ] Reuse the existing signal taxonomy (areas, categories, languages, frameworks) rather than inventing competing frontend/backend standards. Keep task selection, applicability, scoring rules and version explicit; slices with different protocols are not automatically comparable.
- [ ] A single artifact and its validated review observations can contribute to Build / Frontend, Build / TypeScript, Build / React, Shield / Frontend, Slop / React and Greed / Frontend without regenerating it. Track provenance and avoid double-counting correlated observations in aggregates.
- [ ] Records should identify model/version, harness/configuration, benchmark type, instance/version, dimensions, evaluation sample, quality and cost metrics, coverage and uncertainty. Derive records from immutable runs; allow recomputation with explicit scoring versions.

## Additional research ideas (not approved benchmark types)

- [ ] Drift: compare model versions on frozen benchmark instances and paired tasks; identify competency-specific regressions and cost changes with uncertainty. Treat this as analytics across existing records, not a mandatory separate benchmark type.
- [ ] Discipline: measure compliance with explicit repository instructions, architecture constraints, AGENTS.md and skills (e.g. use Zod, avoid any, respect package boundaries). Separate functional success from rule compliance; validate applicability and contradictory instructions. Consider as a Build subscore or a separate type only if justified.
- [ ] Endurance: evolve a single project through a fixed sequence of feature requests, fixes and refactors (e.g. 10–20 tasks); measure quality trajectory, cumulative technical debt, regressions, duplication, architectural erosion, task completion and total cost. Record snapshots and distinguish fresh-context versus persistent-context agent protocols. Consider as a longitudinal Build/Pack scenario first.
- [ ] Legacy: give models identical existing repositories (human-authored or model-authored) and change requests; assess architecture comprehension, reuse, unnecessary churn, compatibility and regression avoidance. Compare against greenfield Build separately; use authorized/licensed fixtures. Treat as a Build scenario for feature additions or a Refactor scenario for transformations initially.
- [ ] Wire: potential integration specialization covering API contracts, service interactions, events, MCP and external dependencies; defer creating a separate benchmark type until it adds distinct value beyond Build/Hunt/Shield.

## Public benchmarks landing page — UI concept

- [x] Present the benchmark types as compact cards with the abbreviated brand prefix IB, a short title, and exactly one memorable, provocative question. Avoid dense technical descriptions at the landing-page level; link each card to its type page with planned specializations. Methodology, filters and model records remain future work.
- [ ] Explore the existing Iron Bro visual identity (dark surfaces, neon green accents, simple icons), responsive grid and accessible keyboard/focus/contrast behavior. The following copy is proposed, not final.

| Card title  | Question               |
| ----------- | ---------------------- |
| IB Build    | Can it build?          |
| IB Hunt     | Can it spot bullshit?  |
| IB Fix      | Can it fix it?         |
| IB Shield   | Is it secure?          |
| IB Greed    | Is it worth it?        |
| IB Slop     | Is it dumb?            |
| IB Pack     | Can it play along?     |
| IB Refactor | Can it clean up?       |
| IB Vibe     | Can it read your mind? |

Proposed landing headline: "Know your Iron Bro." Supporting copy: "Not all intelligence is created equal." Prefer "Is it worth it?" over "Is it cheap?" for Greed, because the benchmark measures value relative to quality rather than absolute price. Keep playful copy distinct from actual measured claims.

The initial frontend shell is available at /benchmarks and /benchmarks/[type]. It shows planned specializations and explicit empty states; no results, backend integration or actual benchmark execution are implemented. Placeholder pages are not indexed until real content is published.

## Benchmark report classification and area coverage

- [x] Use three-character benchmark type codes: IBB (Build), IBH (Hunt), IBF (Fix), IBS (Shield), IBG (Greed), IBL (Slop), IBP (Pack), IBR (Refactor), IBV (Vibe).
- [x] Show all twelve planned benchmark areas on every type page: FE (Frontend), BE (Backend), AP (API), DB (Database), QA (Testing), IN (Infrastructure), MB (Mobile), DT (Desktop), LB (Libraries), CL (CLI), AI (AI Engineering), FS (Full-stack). These are benchmark presentation codes; verify mapping to the canonical signal taxonomy before backend integration.
- [x] Compose report card titles as TYPE-AREA Report (e.g. IBB-FE Report), producing 108 unique planned report slots. Empty slots show "Not published yet." rather than a fictional publication date.
- [ ] Display the actual report publication month and year (e.g. March 2026 as an illustrative format only) once published. Support historical report editions and model records without confusing classification code with unique report identity. Keep language/framework/model/version as separate dimensions; optionally reuse existing three-character signal category codes for quality slices.

## Infrastructure and reproducibility

- [ ] Design a separate benchmark domain (suite/task/signal snapshots, model configurations, runs, artifacts, reviews, adjudications, metrics and costs); investigate reusing Signal Sets, Review Profiles and Review Sessions without polluting production Reports/Signal Statistics.
- [ ] Build an isolated runner with sandboxed execution, no production secrets, pinned dependencies, auditable logs, resource limits and resumable execution. Store artifact hashes and raw outputs with suitable access controls.
- [ ] Publish methodology, versioned datasets, example tasks, runner and score definitions; retain independent held-out tasks/controls and protect against contamination. Review generated-code licensing and privacy before public release.
- [ ] Establish pilot budget and stop criteria before scaling. Start with a small number of tasks/models/repeats and a curated signal snapshot; validate scoring and reviewer reliability before spending heavily.
- [ ] Decide final naming, scope, weighting, confidence thresholds, cost budget, adjudication process, and publication/monetization policy before implementation.

## Product hypothesis

Iron Bro Catalog describes engineering problems; Iron Bro Benchmarks measure model competencies and economic tradeoffs; Iron Bro MCP applies those insights in practice. Public leaderboards and model routing may be useful products, but claims require validated results. No benchmark scores are claimed here.
