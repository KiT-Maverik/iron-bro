# Software Engineering at Google (2020) — Batch 4: Chapters 16–20

**Consolidation status:** This five-chapter batch has been integrated into the single parent Draft PR #58. Historical references below to a separate open child or a pending integration describe the state when the batch was authored. Full CI checks and final independent editorial review remain outstanding; parent #58 is not merged into `master`.

## Source, scope, and boundaries

- **Book:** Titus Winters, Tom Manshreck, and Hyrum Wright (curators), _Software Engineering at Google: Lessons Learned from Programming Over Time_. O'Reilly Media, first edition, 2020.
- **Publisher:** https://oreil.ly/software-engineering-at-google
- **Supplied source:** complete 602-page user PDF. Its chapters 16–20 are printed pp. **327–349**, **351–370**, **371–398**, **399–416**, and **417–428**.
- **Parent:** draft PR #58. **Sibling children:** #59 (Ch. 1–5), #60 (Ch. 6–10), #61 (Ch. 11–15). This child is based on the parent book branch. Changes that overlap a sibling-owned signal are made on the original sibling branch, not copied into this child.
- **Signal rule:** locate a recurring problem in code, build/index configuration or repository-visible tooling; identify a material mechanism, diagnostics, exceptions and realistic mitigation. Do not transform a Google-specific practice into a mandatory industry-wide rule.

## Coverage and disposition by chapter

| Chapter                                       | Sections examined and source-specific decision                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **16. Version Control and Branch Management** | **0 new.** "Source of Truth" supports distinguishing independently maintained authoritative revisions from intentional release snapshots, but **AR-015** already handles competing facts in a repository. "The 'One-Version' Rule" and "Scenario: Multiple Available Versions" support **DE-007**, enriched with an actual dependency conflict/compatibility diagnostic. "Dev Branches", "(Nearly) No Long-Lived Branches", and "Release Branches" describe coordination trade-offs: no automatic signal for every dev branch, release branch or temporary version skew. The book explicitly recognizes circumstances where more than one version is justified.                                                                                           |
| **17. Code Search**                           | **New SEG-009** from "Index Latency" and "Selected Trade-Offs: Completeness: Repository at Head; Completeness: All Versus Most-Relevant Results". An agent relying on exhaustive code search can miss real call sites when the index is incomplete, stale or silently truncated. Required proof: discrepancy between the documented search scope and authoritative same-revision source. **DO-003** receives a publication reference for "How Do Googlers Use Code Search?" and "Integration with Other Developer Tools": navigable links between implementations and relevant history/design are useful, but not mandatory per-line links.                                                                                                               |
| **18. Build Systems and Build Philosophy**    | **New SEG-010** from "It's All About Dependencies", "Artifact-Based Build Systems" and "Distributed Builds: Remote caching": effective build inputs excluded from a cache/dependency graph can yield stale or incorrect artifacts. **DE-009 enriched** for uncontrolled external artifact identity, **CI-007 enriched** for dependency-aware orchestration and module granularity, **CI-012 enriched** for cache correctness/performance trade-offs. **CI-005** receives the publication for avoidable task serialization. **DE-007** also cites external version conflicts. Figure 18-2 (remote caching, printed p. 387) illustrates why safe input-based reuse matters; it is not evidence that every project needs a distributed cache.                |
| **19. Critique: Google's Code Review Tool**   | **0 new.** "Understanding the State of a Change" and the "Whose turn" feature strengthen **GH-003**: a consequential review handoff should expose whose response/check is awaited, but no custom attention-set UI is mandated. "After Commit: Tracking History" directly supports the existing **GH-004** on durable decision history; "Stage 1: Create a Change: Diffing" also supports the already-created **SEG-005** on reviewable changes. Their publication metadata was updated _in sibling #60_ (commit `05abc9cedb49e4f0dffa0f6a15e9f9636f0dfb52`), avoiding conflicting duplicate edits here. The review tool's other UI details are descriptive features, not independent code defects.                                                        |
| **20. Static Analysis**                       | **New SEG-011** from "Focus on Developer Happiness" and "Integrated Feedback Channels": material numbers of false, irrelevant or incomprehensible findings make a configured analyzer ineffective. Require actual findings and triage consequences; technically correct warnings ignored by a user are not automatically false. **TL-008 enriched** for misleading individual diagnostics and suggested actionable context. "Make Static Analysis a Part of the Core Developer Workflow" and "Presubmits" reinforce **SEG-004**, the existing missing mandatory-rule-enforcement signal, whose publication metadata was updated _in sibling #60_. No universal blocking rule, fixed false-positive percentage, or required one-click autofix is inferred. |

## Authoring inventory

**This child:**

- **3 new:** `SEG-009` — Repository Code Search Silently Omits Required Results; `SEG-010` — Build Artifact Depends on Untracked Inputs; `SEG-011` — Uncalibrated Static Analysis Flood Masks Useful Findings.
- **6 existing records substantively enriched and source-attributed:** `DE-007`, `DE-009`, `CI-007`, `CI-012`, `GH-003`, `TL-008`.
- **2 records receiving Supporting Publications only:** `DO-003`, `CI-005`.
- **One standalone analysis document:** this file.
- **Sibling #60 receives three publication extensions:** `SEG-004` (Ch. 20), `SEG-005` (Ch. 19), `GH-004` (Ch. 19). They remain in the existing records, not shadow copies.

## Consolidated or rejected source candidates (13)

1. A **mandatory trunk-based development policy**, zero dev branches, or forced immediate integration for every team (Ch. 16): book explains trade-offs; supported release branches and separate governance can be intentional.
2. A universal **single external version for every dependency across all deployment boundaries** (Ch. 16/18): the concrete version conflict is addressed through DE-007; independently deployed or compatibility-tested versions can be justified.
3. A separate generic **single-source-of-truth** signal for source control (Ch. 16): AR-015 already covers competing authoritative definitions.
4. A requirement to build a **custom Google-style Code Search** in every repository (Ch. 17): IDE, grep and standard indexes may suffice.
5. A defect whenever Code Search returns only **relevant ranked results** or excludes binaries/generated bundles (Ch. 17): SEG-009 applies only when a required exhaustive query is misrepresented.
6. A universal maximum acceptable **index latency** (Ch. 17): diagnose missed required revisions in an actual consuming workflow, not a fixed delay.
7. A universal **Bazel/artifact-oriented build system mandate** over task-oriented tooling (Ch. 18): CI-007 and SEG-010 require measured orchestration or correctness failures.
8. A mechanical **one BUILD target per source file** or compulsory 1:1:1 granularity (Ch. 18): fine-grained targets impose metadata and maintainability costs; inspect actual incremental benefits.
9. A new **cache too slow** signal (Ch. 18): CI-012 already covers cache effectiveness, key configuration and transfer overhead.
10. A duplicate for **uncontrolled floating third-party versions** (Ch. 18): DE-009 already covers reproducible dependency resolution.
11. A **mandatory review dashboard, attention-set UI or reviewer SLA** (Ch. 19): GH-003 requires an actual recoverability/next-action gap, not one tool design.
12. A new **missing PR decision history** signal (Ch. 19): GH-004 already covers it; source attribution belongs to the sibling record.
13. Every analyzer warning must be **blocking, automatically fixable or zero-false-positive** (Ch. 20): SEG-011 examines actionable quality and context; security/exploratory checks can legitimately have higher review costs.

## Semantic uniqueness and false-positive safeguards

- **SEG-009 vs TL-002/TE-005:** completeness of code _search results_ vs script path enumeration vs test execution discovery. Document relevant index exclusions and actual target revision before reporting.
- **SEG-010 vs CI-012/CI-010/DE-009:** an incomplete build _input dependency_ causing invalid reuse vs inefficient cache use, validation environment drift or unpinned third-party artifacts. Root-cause finding should not be duplicated.
- **SEG-011 vs TL-008/CI-019/SEG-004:** persistently low signal quality across analyzer output vs single unclear diagnostic, ignored failing mandatory baseline or missing checker for an explicitly mandatory rule. A large warning count alone is not a defect.
- **GH-003 vs a new code review workflow signal:** existing persistent execution-state record adequately includes reviewer/author next-action handoffs when observable and important; no extra catalog ID needed.
- **Sibling integration:** `SEG-004`, `SEG-005`, and `GH-004` are edited on PR #60, not duplicated in this child. Preserve that cross-batch citation extension when integrating #60 and this child into #58.
- All records remain _investigation cues_, not claims of identified incidents in Google's repositories or the user's software.

## Verification and remaining work

- [x] Inspect chapters 16–20 in the supplied PDF and relevant diagrams/section headings.
- [x] Compare candidate root causes with current Iron Bro catalog and earlier open sibling signal descriptions.
- [x] Create 3 distinct complete signals, enrich/cite 8 existing records and update 3 sibling-owned publications.
- [x] Document five chapter dispositions including zero-new-signal chapters 16 and 19.
- [ ] Run executable schema/style/CI checks; GitHub-only editing has not run those checks.
- [ ] Re-check source publication metadata and duplicate IDs on the assembled parent after the child branches are actually integrated.
- [ ] Obtain review and explicit user authorization before merging.

**Source coverage:** 20 / 25 chapters analyzed across four open draft child PRs (80%); none is represented as merged into parent #58. **Next batch:** Chapters 21–25 — Dependency Management, Large-Scale Changes, Continuous Integration, Continuous Delivery, Compute as a Service.
