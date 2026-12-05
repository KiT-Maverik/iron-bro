---
id: CCOMP-008
name: 'Loop Control Variable Reassigned to Force Termination'
summary: 'A loop modifies its own control index to emulate an exit, making termination and subsequent index use depend on hidden arithmetic.'
source: ai
basis: literature-derived
categories: ['code-quality', 'reliability']
architectureStyles: ['agnostic']
languages: ['agnostic']
frameworks: ['agnostic']
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 16, §16.2, pp. 377–378 — termination via loop-index reassignment and misuse of terminal index'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
reporter: null
---

# Loop Control Variable Reassigned to Force Termination

## Problem

A counter-controlled loop reassigns its induction variable inside the body to **force early termination** instead of expressing the exit as control flow. For example, a loop over indices 0–99 assigns `i = 100` after finding an item, expecting the next loop condition to exit. The outcome then depends on whether the loop increment still executes, whether the index is reused after the loop, and the language's actual iteration semantics. The problem is **a hidden and fragile termination contract**, not the mere mutation of an ordinary loop-local variable.

## Consequences

- Future changes to loop bounds, iteration increments or nested control flow silently invalidate the magic exit value.
- A final increment can overflow or change the post-loop index from the value the caller expects.
- Reviewers can mistake forced termination for an ordinary completed iteration and miss boundary cases.
- A nested loop can inadvertently modify the counter of an outer loop, skipping work or ending it early.

## Detection

1. Locate loops with an induction/control variable (especially `for` and `forEach`-like lowered patterns) and inspect writes to that same binding inside the loop body or callees that can mutate its referenced state.
2. Trace the **normal increment, early exit and final value** for representative inputs, including a successful match near either endpoint and no-match cases. Check post-loop use of the variable.
3. Determine whether an assignment is a legitimate part of the algorithm (e.g. skip-ahead scanning or stateful cursor repositioning) or simply a magic replacement for `break`/`return`. The latter needs a reachable confusion or correctness risk; syntax alone is not enough.
4. Check whether the language's iterator/control semantics make writes ineffective, forbidden or intentionally meaningful. Examine nested loops for index reuse/cross-talk.
5. Distinguish from **CC-006** (specific incorrect boundary behavior), **CC-047** (unintended empty body), and **RG-RT-012** (redundant flags that only mirror a control transfer). Report one primary cause when they describe the same failure.

## Remediation

Use an explicit early exit (`break`, `return`, result option) when the supported language and contract allow it; use a condition-controlled loop when a dynamic cursor or skip-ahead algorithm genuinely needs to change its position. Preserve search success as a separate result rather than overloading the final index with success status. Test found-at-start, found-at-end and not-found cases and any code that reads the index after looping.

## Exceptions

Binary searches, parsers, state machines, graph walks and sparse iteration may intentionally modify position to skip work. In those designs the cursor update is part of the algorithm, not a disguised exit. Language-level iterator mutation restrictions or a proven closed-form index update can also eliminate the risk. Do not demand `break` merely because an algorithm changes an index.
