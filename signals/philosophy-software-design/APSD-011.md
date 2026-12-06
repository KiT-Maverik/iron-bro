---
id: APSD-011
name: 'Behavioral Documentation Contradicts the Current Implementation'
summary: 'Comments or API guidance retained after a code change state consequential behavior that the current implementation no longer provides.'
source: ai
basis: literature-derived
categories: ['documentation', 'code-quality', 'reliability']
architectureStyles: ['agnostic']
languages: ['agnostic']
frameworks: ['agnostic']
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 32 §32.4 pp. 785–786; §32.5 p. 806 — incorrect and outdated comments'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
    - title: 'John K. Ousterhout, A Philosophy of Software Design (1st ed., 2018), Chapter 16, Sections 16.2–16.6'
      link: https://web.stanford.edu/~ouster/cgi-bin/book.php
reporter: null
---

# Behavioral Documentation Contradicts the Current Implementation

## Problem

A behaviorally significant source comment, API contract, design note or caller-facing usage example is no longer true after a change to the implementation it describes. This is particularly damaging when documentation still claims an old precondition, failure response, ownership rule, state transition or concurrency behavior; consumers and agents may follow the obsolete guidance while the code now does something else. The mismatch is not simply an imprecise phrase or a comment located far from its code: it is a **specific, consequential contradiction**.

## Consequences

- Callers use a method under assumptions its implementation no longer satisfies, producing regressions or incorrect changes.
- New maintainers can accidentally revert a necessary fix because the retained explanation asserts the old rationale or invariant.
- As contradictions accumulate, reviewers stop trusting useful documentation, increasing the need to rediscover behavior manually.

## Detection

1. Inspect an actively used interface, state transition or implementation alongside nearby comments and authoritative design notes. Compare what each statement **actually promises** with current behavior; prioritize recently changed code, but recognize that an inherited contradiction can be found without a relevant diff in the current PR.
2. Trace high-risk changes to return values, units, side effects, exceptional outcomes, ownership, lifecycle and concurrency behavior. Follow references when the relevant explanation is deliberately centralized elsewhere.
3. Show an explicit mismatch with code, a verified contract test or a changed invariant. A comment unchanged in the diff is **not** proof that it is stale; a comment that describes rationale may remain valid after internal refactoring.
4. Determine whether a reader or consumer could make a materially wrong decision because of the contradiction. If so, identify the canonical intended behavior before revising the prose.
5. Prefer inspecting the changed code and its dependent contracts over requiring an indiscriminate comment-count or freshness audit.

**Boundary:** DO-002 concerns an accurate but poorly discoverable usage constraint; DO-003 concerns difficulty tracing a documented design requirement to implementation. Here the documentation and current implementation make **incompatible concrete claims**, regardless of their proximity. Do not report the same issue twice.

## Remediation

Confirm the intended behavior with owners, requirements and tests. Update the authoritative interface or design explanation alongside the implementation; remove or redirect obsolete copies. Position precise comments near their changing code when feasible, while keeping truly cross-module decisions in one discoverable place. For externally consumed changes, update contract tests, examples and compatibility notes as appropriate. Add targeted checks when a documented invariant can be enforced mechanically.

## Exceptions

Historical documentation and migration notes may intentionally describe previous behavior when clearly dated and scoped. Explanatory comments about stable high-level intent can remain correct after substantial algorithmic changes. An API contract may deliberately differ from current implementation because the **code**, not the document, is wrong; fix the appropriate side after determining authority. Lack of comments is not this signal.
