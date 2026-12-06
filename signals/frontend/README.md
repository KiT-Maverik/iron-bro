# Frontend engineering review signals

This directory contains **47 literature-backed frontend review candidates** across React (7), Angular (9), Vue (11), TanStack Query (4), Next.js (4), cross-framework SSR/hydration (2), CSS (2), browser performance (5) and accessibility (3). The original 10 general `FE-001`–`FE-010` signals remain at the top level.

A catalog entry is **a reason to investigate, not a confirmed defect or an automatic refactoring mandate**. Review observable behavior, project constraints, version support, valid exceptions and evidence before reporting.

## Frontend catalog index

| Framework                         | Signal ID                                | Investigation topic                                     |
| --------------------------------- | ---------------------------------------- | ------------------------------------------------------- |
| React                             | [FE-RE-001](react/FE-RE-001.md)          | Stale closure across reactive updates                   |
| React                             | [FE-RE-002](react/FE-RE-002.md)          | Effect with missing resource cleanup                    |
| React                             | [FE-RE-003](react/FE-RE-003.md)          | Async Effect allows stale result to win                 |
| React                             | [FE-RE-004](react/FE-RE-004.md)          | Unstable identity for reorderable list items            |
| React                             | [FE-RE-005](react/FE-RE-005.md)          | Effect resubscribes due to unstable dependencies        |
| React                             | [FE-RE-006](react/FE-RE-006.md)          | Local state preserved across different logical entities |
| React                             | [FE-RE-007](react/FE-RE-007.md)          | Observable side effects during render                   |
| Angular                           | [FE-NG-001](angular/FE-NG-001.md)        | Effect used to propagate derived state                  |
| Angular                           | [FE-NG-002](angular/FE-NG-002.md)        | Subscription outlives its intended owner                |
| Angular                           | [FE-NG-003](angular/FE-NG-003.md)        | Expensive work during change detection                  |
| Angular                           | [FE-NG-004](angular/FE-NG-004.md)        | Collection tracking breaks logical item identity        |
| Angular                           | [FE-NG-005](angular/FE-NG-005.md)        | Sanitization bypass accepts untrusted values            |
| Angular                           | [FE-NG-006](angular/FE-NG-006.md)        | RxJS teardown fails across higher-order operators       |
| Angular                           | [FE-NG-007](angular/FE-NG-007.md)        | Effect leaves work running after invalidation           |
| Angular                           | [FE-NG-008](angular/FE-NG-008.md)        | Direct DOM sink receives untrusted content              |
| Angular                           | [FE-NG-009](angular/FE-NG-009.md)        | Zone.js causes redundant change detection               |
| Vue                               | [FE-VU-001](vue/FE-VU-001.md)            | Computed getter has side effects                        |
| Vue                               | [FE-VU-002](vue/FE-VU-002.md)            | Watcher lets superseded work continue                   |
| Vue                               | [FE-VU-003](vue/FE-VU-003.md)            | Child mutates parent-owned prop data                    |
| Vue                               | [FE-VU-004](vue/FE-VU-004.md)            | Deep watch traverses large state without need           |
| Vue                               | [FE-VU-005](vue/FE-VU-005.md)            | Large list fully rendered despite measured cost         |
| Vue                               | [FE-VU-006](vue/FE-VU-006.md)            | Asynchronously created watcher outlives component       |
| Vue                               | [FE-VU-007](vue/FE-VU-007.md)            | Async watchEffect misses dependencies after await       |
| Vue                               | [FE-VU-008](vue/FE-VU-008.md)            | v-for fails to preserve stateful item identity          |
| Vue                               | [FE-VU-009](vue/FE-VU-009.md)            | Unnecessary deep reactivity for large immutable data    |
| Vue                               | [FE-VU-010](vue/FE-VU-010.md)            | Composable destructuring loses reactivity               |
| Vue                               | [FE-VU-011](vue/FE-VU-011.md)            | Untrusted template execution                            |
| TanStack Query                    | [FE-TQ-001](tanstack-query/FE-TQ-001.md) | Cache key misses or misidentifies request inputs        |
| TanStack Query                    | [FE-TQ-002](tanstack-query/FE-TQ-002.md) | Placeholder data persisted as initialData               |
| TanStack Query                    | [FE-TQ-003](tanstack-query/FE-TQ-003.md) | Background error replaces usable cache data             |
| TanStack Query                    | [FE-TQ-004](tanstack-query/FE-TQ-004.md) | Concurrent optimistic mutation race                     |
| Next.js                           | [FE-NX-001](nextjs/FE-NX-001.md)         | Avoidable sequential server-fetch waterfall             |
| Next.js                           | [FE-NX-002](nextjs/FE-NX-002.md)         | Redundant same-app Route Handler HTTP call              |
| Next.js                           | [FE-NX-003](nextjs/FE-NX-003.md)         | Mutation leaves cached views stale                      |
| Next.js                           | [FE-NX-004](nextjs/FE-NX-004.md)         | Redirect swallowed by catch handler                     |
| SSR (React/Next.js, Angular, Vue) | [FE-SSR-001](ssr/FE-SSR-001.md)          | Server and initial client hydration trees diverge       |
| SSR / HTTP streaming              | [FE-SSR-002](ssr/FE-SSR-002.md)          | Buffering delays browser resource discovery             |
| CSS                               | [FE-CSS-001](css/FE-CSS-001.md)          | Overlay trapped inside a lower stacking context         |
| CSS                               | [FE-CSS-002](css/FE-CSS-002.md)          | Measured runtime CSS generation overhead                |
| Browser performance               | [FE-PF-001](performance/FE-PF-001.md)    | Repeated synchronous layout thrashing                   |
| Browser performance               | [FE-PF-002](performance/FE-PF-002.md)    | Critical LCP resource starts loading late               |
| Browser performance               | [FE-PF-003](performance/FE-PF-003.md)    | Dynamic content causes unexpected layout shifts         |
| Browser performance               | [FE-PF-004](performance/FE-PF-004.md)    | Unmounted UI remains retained in memory                 |
| Browser performance               | [FE-PF-005](performance/FE-PF-005.md)    | Virtualized content loses scroll anchor                 |
| Accessibility                     | [FE-AX-001](accessibility/FE-AX-001.md)  | CSS-only widget lacks accessible interaction semantics  |
| Accessibility                     | [FE-AX-002](accessibility/FE-AX-002.md)  | Sortable drag-and-drop excludes non-pointer users       |
| Accessibility                     | [FE-AX-003](accessibility/FE-AX-003.md)  | Alternative text exists but lacks meaning               |

## Existing general signals and duplicate-finding boundaries

- [FE-002 — Derived State Duplication](FE-002.md) covers independent copies of derived UI state. It now includes mirrored props, copied selected records versus selected IDs, and direct supporting publications; do **not** add a redundant React derived-state signal. For a single redundant-state defect, do not also issue [FE-005](FE-005.md) merely because an Effect performs synchronization.
- [FE-005 — Effect-Driven Architecture](FE-005.md) covers React Effect chains, event-owned actions performed through Effects, and unnecessary child-to-parent synchronization. [FE-RE-005](react/FE-RE-005.md) is different: it covers _unnecessary resubscription_ by an otherwise justified Effect; [FE-RE-001](react/FE-RE-001.md) covers _stale captures_.
- [FE-006 — Premature Memoization](FE-006.md) covers caching/memoization without a justified performance or reference-stability benefit. Do not treat the absence of memoization as a defect.
- [FE-RE-002](react/FE-RE-002.md) is resource teardown; [FE-RE-003](react/FE-RE-003.md) is a stale asynchronous result; [FE-RE-006](react/FE-RE-006.md) is a logical entity reset. An overlapping symptom should yield one finding unless distinct failures are demonstrated.
- [FE-NG-002](angular/FE-NG-002.md) is a subscription without suitable ownership/disposal; [FE-NG-006](angular/FE-NG-006.md) is an operator-ordering failure even though teardown appears present. [FE-NG-007](angular/FE-NG-007.md) is about cleanup of resources started by Angular signal Effects, not about copying derived state in [FE-NG-001](angular/FE-NG-001.md).
- [FE-NG-005](angular/FE-NG-005.md) is an unsafe `bypassSecurityTrust...` trust assertion; [FE-NG-008](angular/FE-NG-008.md) is an unsafe imperative DOM sink. They may point to the same trust-boundary defect: report it once.
- [FE-VU-002](vue/FE-VU-002.md) concerns work left active when a watcher _reruns_; [FE-VU-006](vue/FE-VU-006.md) concerns a watcher not bound to component lifetime _when created_. [FE-VU-007](vue/FE-VU-007.md) concerns reactive sources not tracked after `await`, not stale results.
- [FE-VU-004](vue/FE-VU-004.md) concerns expensive `deep` **watcher traversal**, [FE-VU-009](vue/FE-VU-009.md) concerns expensive **deep reactive property access**, and [FE-VU-005](vue/FE-VU-005.md) concerns excessive **rendered DOM**. The root cause must be confirmed by profiling.
- List identity is framework-specific: [FE-RE-004](react/FE-RE-004.md), [FE-NG-004](angular/FE-NG-004.md), and [FE-VU-008](vue/FE-VU-008.md). Apply only the relevant framework signal.

- TanStack Query is a library with adapters for multiple frameworks, not itself a rendering framework. Its records therefore use framework-agnostic applicability with the `tanstack-query` tool facet; confirm the actual adapter and version before applying React-oriented examples.
- [FE-TQ-001](tanstack-query/FE-TQ-001.md) addresses **cache identity**, while [FE-TQ-002](tanstack-query/FE-TQ-002.md) addresses **persisting non-authoritative placeholder data**, and [FE-TQ-003](tanstack-query/FE-TQ-003.md) addresses **UI policy after a failed background refetch**. These are distinct from general [FE-002](FE-002.md) duplicated UI state.
- [FE-SSR-001](ssr/FE-SSR-001.md) unifies React/Next.js, Angular and Vue **hydration mismatches** under one cross-framework root cause. [FE-NG-008](angular/FE-NG-008.md) remains about **untrusted DOM security sinks**; identical direct DOM code may raise one or both only with independently demonstrated security and hydration risks.
- [FE-NX-001](nextjs/FE-NX-001.md) concerns serial **independent network requests**; [FE-PF-002](performance/FE-PF-002.md) concerns late **critical visual resource loading**. Diagnose the actual critical path instead of issuing both for the same generic “slow page” observation.
- [FE-PF-001](performance/FE-PF-001.md) is measured **forced synchronous browser layout**, whereas [FE-NG-003](angular/FE-NG-003.md) is broader Angular change-detection cost. Prefer the most specific demonstrated mechanism.
- [FE-AX-001](accessibility/FE-AX-001.md) is a specific broken interactive widget; [FE-008](FE-008.md) is the wider process problem of deferring accessibility, not a second finding for the same widget.

- [FE-TQ-004](tanstack-query/FE-TQ-004.md) addresses **concurrent optimistic mutation and refetch races**, separate from [FE-TQ-001](tanstack-query/FE-TQ-001.md) query-key identity and [FE-TQ-003](tanstack-query/FE-TQ-003.md) UI handling of background failures.
- [FE-NG-009](angular/FE-NG-009.md) is limited to **zone-based Angular** and redundant **triggers**; [FE-NG-003](angular/FE-NG-003.md) concerns **expensive computations per change-detection pass**. Do not issue both for one unqualified "slow change detection" symptom.
- [FE-NX-003](nextjs/FE-NX-003.md) distinguishes Server Action-only `updateTag` from stale-while-revalidate tag invalidation and Router Cache refresh, rather than assuming a mutation automatically updates every client view.
- [FE-NX-002](nextjs/FE-NX-002.md) addresses a redundant **same-app server HTTP hop**, whereas [FE-NX-001](nextjs/FE-NX-001.md) addresses **serial independent requests**; [FE-NX-003](nextjs/FE-NX-003.md) addresses actual **Next.js cache staleness after mutation**, not default caching assumptions from older releases. [FE-NX-004](nextjs/FE-NX-004.md) is a separate redirect-control error.
- [FE-RE-007](react/FE-RE-007.md) concerns **impure render-time operations**, not post-commit Effects in [FE-005](FE-005.md). [FE-VU-011](vue/FE-VU-011.md) is a framework-specific manifestation of untrusted executable contributions ([SE-003](../security/SE-003.md)); report one finding per trust-boundary violation.
- [FE-PF-002](performance/FE-PF-002.md) concerns **initial-page LCP**, not generic client-side route-transition latency; avoid reporting a navigation waterfall as an LCP finding without LCP evidence.
- [FE-PF-004](performance/FE-PF-004.md) requires verified **heap retention after ownership ends**, distinct from the mere presence of a missing cleanup syntax in React/Vue. [FE-PF-005](performance/FE-PF-005.md) concerns **scroll anchor stability** under virtual item-height changes, not excessive DOM count.
- [FE-SSR-002](ssr/FE-SSR-002.md) concerns **server buffering before useful HTML/resource hints arrive**; [FE-PF-002](performance/FE-PF-002.md) concerns **client LCP resource discovery**. Diagnose the measured critical-path problem and avoid double-counting.
- [FE-CSS-002](css/FE-CSS-002.md) requires measurable **runtime style-generation cost**, not stylistic opposition to CSS-in-JS. [FE-AX-002](accessibility/FE-AX-002.md) requires a tested failure of drag-and-drop non-pointer workflows; [FE-AX-003](accessibility/FE-AX-003.md) requires image-purpose-aware assessment, not mandatory nonempty `alt` on decorative images.

## Source author affiliation

Where a cited publication has an identifiable author with a verified company affiliation, the individual signal may end with an **Article author affiliation** note or an **Article author affiliation and observed company case** note containing the author, company, verification link and time context. **An author's employer is not evidence that this signal was found in that company, nor a company-issued publication or validated real-world finding.** For team-authored documentation without a named verified individual, do not infer an employment claim from the publishing domain. If the company has changed since publication, distinguish historical and current employers. For first-party engineering reports that explicitly document work performed inside a company, a **Corporate case** note can identify that published internal example separately from the author's employer. A first-party article still does **not** prove an occurrence in another user's repository.

## Review method

1. Confirm framework and feature/API version. Vue `onWatcherCleanup()` requires Vue **3.5+**; Angular zone-pollution guidance concerns **Zone.js-based** apps, not zoneless setups. Next.js App Router caching and revalidation rules differ materially across versions (including changes in v15/v16); assess actual configuration and behavior.
2. Read the self-contained **Problem**, **Consequences**, **Detection**, **Remediation**, **Exceptions** and `supportingPublications`. Publications document behaviors and trade-offs; they are **not** statistical evidence of defect prevalence.
3. Observe the suspected behavior. Record a concrete ownership or dependency chain; for performance, prefer representative measurements. A syntactic marker alone is not a confirmed defect.
4. Check what the framework's linter, diagnostics and compiler already enforce. A static warning can be useful evidence but should not become a redundant semantic finding without additional context.
5. Report one most-specific actionable finding per underlying defect; explain why an exception does not apply, and propose a context-sensitive remedy. The repository owner retains the decision to change or keep the design.

## Deferred source candidates

The source-coverage audit also identified possible future signals for **contradictory React UI states**, **external store synchronization**, **Vue props/computed stability**, and **unnecessary component abstraction overhead**. They have **not** been automatically promoted to records: first check actual relevance, overlap with FE-002/FE-006 or other performance signals, and whether framework linting already covers the behavior. The Vue `v-if` plus `v-for` same-element pattern is normally a tooling concern rather than a distinct semantic signal.

See [knowledge capture conventions](../KNOWLEDGE-CONTRACT.md) for record semantics and attribution.
