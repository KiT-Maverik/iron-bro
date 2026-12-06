---
id: CCOMP-009
name: 'Recursive Traversal Lacks a Viable Termination or Depth Bound'
summary: 'A recursive computation can revisit states indefinitely or descend beyond the supported call-stack capacity without an enforceable stop condition.'
source: ai
basis: literature-derived
categories: ['reliability', 'code-quality']
architectureStyles: ['agnostic']
languages: ['agnostic']
frameworks: ['agnostic']
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 17, §17.2, pp. 395–397 — recursive termination, visited-state tracking and call-stack limits'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
reporter: null
---

# Recursive Traversal Lacks a Viable Termination or Depth Bound

## Problem

A recursive computation uses a recursive call on a state space that can **cycle** or become deeper than the runtime can safely handle, but lacks an effective base case, progress measure, visited-state rule, explicit budget or suitable depth-management strategy. A traversal of a cyclic graph can revisit the same node forever; a deep but finite chain can exhaust the call stack even with a correct leaf termination test.

These failure modes share a core design risk: recursive control consumes a limited execution resource without demonstrating termination and depth safety for supported inputs. The presence of recursion by itself is not a defect.

## Consequences

- Infinite or unexpectedly large recursion can hang a request, crash a worker, exhaust stack/memory or open a denial-of-service path for adversarial structured input.
- Repeated exploration of the same state wastes work or produces duplicate side effects.
- A function may pass on small acyclic fixtures but fail on realistic cyclic relationships, malformed inputs or deep hierarchies.
- Mutually recursive operations can hide the actual recursion cycle from a local review.

## Detection

1. Follow direct and mutual recursive call paths; establish the state transformed by each call and the conditions that stop further calls.
2. Check whether every reachable supported input makes monotonic progress toward a base case, including cycles, self-references, empty collections, large depth and non-shrinking partitions.
3. Determine whether a graph/maze traversal tracks visited states using the **correct identity** and before following edges that can return to a previously visited state. Check whether a safety counter resets accidentally in each recursive frame.
4. Separately bound the **maximum reachable call depth** against stack/runtime limits and resource budgets. A visited set can prevent cycles but does not prevent stack exhaustion on a very deep acyclic path.
5. Confirm whether a library/compiler safely supplies tail-call optimization, an explicit stack, bounded input validation or another enforced mitigation in the supported environment; do not assume optimizations are available.
6. Distinguish from **CC-006** (general edge-case behavior) and **REL-006** (persistent runtime state grows without reclamation). Prefer this signal when the specific cause is the recursion's unbounded control depth or repeated state.

## Remediation

Define and enforce a base case and progress invariant; track visited nodes for cyclic traversals, or reject unsupported cycles. Where depth can be arbitrarily large, convert to explicit iterative traversal, use an owned work queue or enforce a domain-appropriate maximum depth, time, node or operation budget. Handle budget exhaustion explicitly and verify worst-case permitted depth, cycles, mutually recursive paths and boundary inputs. Prefer recursion when the problem is naturally bounded and clearer.

## Exceptions

Small, known-bounded trees and mathematically proven decreasing recursive algorithms are often safe without a defensive counter. A language/runtime with a **verified** tail-call guarantee may support deep recursion of the appropriate form. Recursive descent parsers and graph algorithms can legitimately recurse when their input limits, visited-state rules and resource bounds are explicit.
