# Iron Bro Monthly Report & Efficiency — TODO / research roadmap

Status: **proposal only**. This document defines candidate public reporting and experimental work. It does not claim that a leaderboard, monthly publication, or causal efficiency measurement already exists, and it does not authorize implementation or public release.

## 1. Iron Bro Monthly Report

Publish an optional, reproducible monthly snapshot of how coding agents use Iron Bro, how reviewers respond to their findings, and how much evidence supports model comparisons.

### Candidate sections

- [ ] **Most used reviewing models:** number of completed eligible reviews, distinct review sessions, and distinct consenting reporter accounts by model and model version. Define "popular" explicitly; use review volume as the primary ranking only if exposure is comparable, and show account/session coverage separately. Never imply that the count represents global model market share.
- [ ] **Highest recommendation Consensus:** rank models by agreement between their **independent** `agentSuggestedVerdict` and the review owner's final `userVerdict`, subject to evidence thresholds. The agent chooses **`fix-now`**, **`put-in-backlog`**, or **`too-expensive-to-fix`**. The owner may choose the same three positive dispositions or reject the finding with **`false-positive`**, **`irrelevant`**, **`trivial`**, **`spam`**, or **`not-worth-fixing`**. Only an exact positive-positive match counts as agreement; a different positive decision **or any negative owner verdict** is a comparable disagreement. Skipped, withheld, non-findings, and missing agent recommendations do not count.
- [ ] **Most reviewed signals and Signal Sets:** published catalog popularity measured in deliveries versus completed checks; distinguish distribution from actual investigation and from accepted findings.
- [ ] **Review outcomes:** accepted finding share, false-positive / irrelevant / trivial / spam / not-worth-fixing distributions, coverage, deferred fixes, and not-found/not-applicable frequency. Keep **accepted findings** separate from **actually fixed findings**.
- [ ] **Interesting trends:** month-over-month changes, common technology areas, cost and tool usage if available, new signals, and reliable movement in rankings. Do not present differences smaller than uncertainty as wins.
- [ ] Optionally distinguish provider, model family, exact version, and **agent harness/configuration**. An underlying model, an orchestration harness, and a reviewing agent are not the same benchmark contestant.

### Data integrity and fair rankings

- [ ] Establish a canonical, immutable reporting snapshot keyed by month (use a documented UTC reporting window), source data version, scoring methodology/version, extraction timestamp, and reproducible query/build.
- [ ] Audit model provenance in the existing per-check `modelProvenance.reviewingModel` pathway. Validate whether a value is self-attested, verified, unknown, or missing. **Do not rank unverified model-name claims as authoritative provider performance.**
- [ ] Explicitly distinguish review-owner disposition from independently human-validated findings. The current owner verdict may originate from an authorized orchestrator; this is not proof of human agreement. Label Consensus accordingly, until actual independent human evaluation can be established.
- [ ] Prevent cherry-picking and gaming: require meaningful minimum comparable-pair and reviewer-account coverage, show raw counts and confidence/credible intervals, apply smoothing and a published ranking rule, group exact model versions consistently, and flag large within-model version changes.
- [ ] Adjust for review difficulty and selection bias: signal/category mix, language/framework, eligibility, inspection coverage, who elected to report, project/reporter clustering, and different review tasks. A high raw Consensus may only mean an easy sample or compliant reviewers.
- [ ] Decide how multiple reports from the same reviewer and repeated deliveries count; prevent repeated submissions from disproportionately influencing a public leaderboard. Respect idempotency and already recorded delivery semantics.
- [ ] Use only explicitly publishable aggregated data with minimum group sizes, privacy suppression, anti-reidentification rules, and no snippets, private paths, private repo/project identifiers, free-text notes, withheld contents, or identifiable contributor data.
- [ ] Document missing-data coverage and bias. Make it impossible for `withheld` to appear as evidence of agreement. Unknown model attribution must stay visible as "unknown" in totals, not silently disappear from the denominator.
- [ ] Make the report reviewable before publication: preview, source/metric QA, documented corrections or restatements, optional download/export, and a permanent archive URL for each month.

## 2. Iron Bro Efficiency — causal experiment, not a self-reported number

**Research question:** *How many more unique, independently validated software defects can an agent detect when using a frozen Iron Bro signal set than when reviewing the same kind of code without it?* Secondary questions: additional actionable findings, fixes, recall, false positives, time, tokens and money per useful finding.

**Critical distinction:** existing Iron Bro review logs observe only signal-assisted activity. Without an equivalent unassisted control, they cannot establish an efficiency uplift or support a claim like "finds X% more bugs."

### Proposed paired/controlled benchmark

- [ ] Choose representative, permission-safe repositories or benchmark tasks spanning frontend, backend, API, database, accessibility, performance and security. Include known positive and negative controls, real defects where feasible, and independently adjudicated ground truth. Define whether the experiment measures *bug detection* or broader engineering findings; not every signal maps to a runtime bug.
- [ ] Randomize assignment to **A: baseline agent review without Iron Bro signals** versus **B: same agent + a versioned, frozen, applicable Iron Bro signal set**. Keep model/version, harness, task, prompt constraints, tool access, code state, time/token budgets and evaluation rules comparable. Use fresh contexts to prevent signal leakage; counterbalance ordering or use matched repetitions.
- [ ] Where possible, use matched tasks/repositories with multiple independent seeds/runs; do not accidentally reuse a model's previously learned findings. Record failed, timed-out and zero-finding runs rather than selecting only successful sessions.
- [ ] Use a blind adjudication stage to merge duplicate issue reports, classify applicability and validity, assign severity/impact, and evaluate findings absent from both arms. Agreement with the test agent or owner alone is insufficient ground truth.
- [ ] Primary endpoint: mean **unique validated defects found per eligible task** in each arm (with confidence interval for the treatment difference and relative uplift). Report an uplift percentage only if the baseline is nonzero and uncertainty is interpretable; otherwise show the absolute difference and "relative uplift undefined."
- [ ] Secondary endpoints: recall on known issues, precision / false-discovery rate, valid findings per reviewer-hour or per token/$, severity-weighted validated findings, coverage, and time to first useful finding. Avoid rewarding agents for flooding humans with low-quality reports.
- [ ] Stratify results by model/version, area, task complexity, signal family and harness only when sample size permits. Explicitly report that an observed lift may be limited to the tested tasks/models/signals.
- [ ] Separately test **fix effectiveness** (validated defects actually removed and regression tests passed) if the product later claims more bugs **fixed**, rather than more bugs **found**. Do not confuse recommendation Consensus, confirmation rate, bug discovery and repair success.
- [ ] Preregister the main metrics, exclusion criteria and statistical analysis; collect reproducibility artifacts/hashes, task and signal-set versions, harness prompts, randomized assignments, adjudication protocol and budgets.
- [ ] Report both positive and null/negative outcomes. Avoid claiming causality from production telemetry, even if it correlates with better review outcomes.

### Candidate output

One **Iron Bro Efficiency** section in the monthly report once there is a sufficiently powered controlled evaluation, plus a dedicated reproducible experiment/benchmark report. Include: study scope, tasks, A/B result counts, absolute validated-defect difference, relative uplift where meaningful, uncertainty, false-positive rate, time/token cost, limitations, and a link to the protocol.

## 3. Implementation tasks (future PRs, out of scope here)

- [ ] Approve reporting semantics: reporting period, exact definition of a model, owner vs human assessment, minimum evidence thresholds, tie handling and popularity basis.
- [ ] Audit existing stored provenance, check outcomes and statistics; write a gap analysis of fields that are trustworthy, derivable, missing or unsafe to publish. Do **not** invent missing historical recommendations or human validation.
- [ ] Design aggregate query/warehouse shape, consent/privacy gates and retention; ensure raw result data never appears in public client responses.
- [ ] Add versioned aggregation and reproducibility tests for correctness (including negative owner verdicts in Consensus), missing attribution, duplicates, withheld, small cohorts and sampling bias.
- [ ] Build a controlled efficiency-study harness using the existing [Iron Bro Benchmarks research roadmap](../../docs/iron-bro-benchmarks-todo.md); avoid creating a second incompatible benchmark methodology.
- [ ] Build a report preview/approval and publication workflow, publish an initial **data-quality/pilot** edition with honest limitations, then only enable comparative rankings or uplift claims after validation.

## Release gates

A public monthly report must not ship model rankings without trustworthy provenance, sufficient comparable data and explicit privacy review. An efficiency claim must not ship without an independently validated **with-signals vs without-signals** comparison. Neither agent-suggested verdicts nor a high Consensus score alone demonstrate code quality, defect discovery, or causal uplift.
