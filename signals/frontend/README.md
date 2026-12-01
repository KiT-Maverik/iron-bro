# Frontend framework review signals

This directory contains candidate review signals for frontend engineering. Each record is an **investigation prompt**, not a universal prohibition or an automatic refactoring instruction. Reviewers must confirm an observable risk, check valid exceptions, and avoid duplicate findings.

## Framework-specific signals

| Framework | ID | Signal |
| --- | --- | --- |
| React | [FE-RE-001](react/FE-RE-001.md) | Stale closure across reactive updates |
| React | [FE-RE-002](react/FE-RE-002.md) | Effect with missing resource cleanup |
| React | [FE-RE-003](react/FE-RE-003.md) | Async Effect allows stale result to win |
| React | [FE-RE-004](react/FE-RE-004.md) | Unstable identity for reorderable list items |
| Angular | [FE-NG-001](angular/FE-NG-001.md) | Effect used to propagate derived state |
| Angular | [FE-NG-002](angular/FE-NG-002.md) | Subscription outlives its intended owner |
| Angular | [FE-NG-003](angular/FE-NG-003.md) | Template performs repeated expensive work |
| Angular | [FE-NG-004](angular/FE-NG-004.md) | Collection tracking breaks logical item identity |
| Angular | [FE-NG-005](angular/FE-NG-005.md) | Sanitization bypass accepts untrusted values |
| Vue | [FE-VU-001](vue/FE-VU-001.md) | Computed getter has side effects |
| Vue | [FE-VU-002](vue/FE-VU-002.md) | Watcher lets superseded work continue |
| Vue | [FE-VU-003](vue/FE-VU-003.md) | Child mutates parent-owned prop data |
| Vue | [FE-VU-004](vue/FE-VU-004.md) | Deep watch traverses large state without need |
| Vue | [FE-VU-005](vue/FE-VU-005.md) | Large list fully rendered despite measured cost |

## Existing general signals — avoid duplication

- [FE-002 — Derived State Duplication](FE-002.md) already covers independent copies of derived state across frontend frameworks. React's [Choosing the State Structure](https://react.dev/learn/choosing-the-state-structure) supports that topic; no duplicate React record was added.
- [FE-005 — Effect-Driven Architecture](FE-005.md) already covers unnecessary React Effects. React's [You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect) supports that topic; no duplicate React record was added.
- [FE-006 — Premature Memoization](FE-006.md) already covers adding React memoization without demonstrated value. Do not infer performance bugs merely from the absence of caching.

For any underlying code issue, report **one** most specific actionable finding unless there are independently evidenced problems. In particular, FE-RE-002 concerns persistent resource ownership while FE-RE-003 concerns out-of-order async results; they may coexist, but should not generate two findings for the same symptom without distinct evidence.

## Review method

1. Confirm the project uses the relevant framework and feature/API version. Some guidance is version-specific (for example, Vue `onWatcherCleanup()` requires Vue 3.5+).
2. Read the in-file **Problem**, **Consequences**, **Detection**, **Remediation** and **Exceptions** without treating cited publications as mandatory rules.
3. Investigate actual behavior and ownership. For performance findings, prefer representative measurements over syntax-only inferences.
4. Check the project's existing lint rules and framework diagnostics: a static warning can be useful evidence, but should not be reissued as a separate semantic finding without added context.
5. Provide a concrete, context-sensitive recommendation; the repository owner makes the final decision.

Each signal includes one or more direct `supportingPublications` links, primarily to official React, Angular or Vue documentation. Sources establish recognized behaviors and recommended patterns, **not** a measured frequency ranking of production defects.

See [catalog conventions](../KNOWLEDGE-CONTRACT.md) for required metadata and interpretation.
