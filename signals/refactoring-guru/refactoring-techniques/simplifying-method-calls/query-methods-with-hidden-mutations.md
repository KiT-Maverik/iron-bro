---
id: RG-RT-018
name: 'Query Methods With Hidden Mutations'
summary: 'An apparently read-only operation also changes domain state in ways its consumers cannot reasonably anticipate.'
source: ai
categories: ['code-quality', 'api']
architectureStyles: ['agnostic']
languages: ['agnostic']
frameworks: ['agnostic']
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 24 §24.3 p. 574 — separate queries from state-changing commands'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
    - title: 'Refactoring.Guru — Separate Query from Modifier'
      link: https://refactoring.guru/separate-query-from-modifier
    - title: 'Clean Code (2nd ed.), Chapter 8 — Function Heuristics: Command Query Separation and acknowledged exceptions, pp. 164–165'
      link: https://www.pearson.com/en-us/subject-catalog/p/clean-code-a-handbook-of-agile-software-craftsmanship-2nd-edition/P200000013239/9780135398579
reporter: null
---

# Query Methods With Hidden Mutations

## Problem

A method returns information while silently modifying persistent domain state, such as `getInvoiceTotal()` also marking the invoice approved. A caller wanting to inspect a value unknowingly performs a command. The smell concerns surprising **semantic** mutation, not harmless memoization with equivalent observable results.

## Consequences

Repeated reads may no longer be idempotent; diagnostics, rendering, retries and tests can trigger state transitions. Access control and transaction boundaries become hard to reason about when a read path writes data.

## Detection

The second edition illustrates a `set(name, value)` operation returning a boolean: in `if (set(...))`, the call reads as a query although it changes state, inviting a wrong interpretation of the condition. The same section explicitly accepts convenient atomic operations like `stack.pop()`, and explains how splitting an atomic read-and-remove can introduce races. Report only when a reasonable consumer cannot infer the mutation, not whenever a method mutates and returns a value.
Inspect call sites, invoked collaborators, database writes, emitted events and mutation of externally observable fields. Check whether consumers reasonably expect a pure query and whether an independent state change needs its own authorization, timing or failure handling. Reproduce a repeated-read scenario or a call from a supposedly read-only context. Do not equate all internal caching or iterator advancement with a violation.

## Remediation

Apply **Separate Query from Modifier**: provide a read method returning the required value and a distinct command that performs the state transition, with names and contracts indicating their effects. Move side effects to an explicit workflow step, and verify ordering, transactions, authorization and backward compatibility. Add regression tests showing that a read cannot change domain state and that the command produces the intended mutation.

## Exceptions

Atomic operations such as queue dequeue, cursor next, transaction commit-and-return, and documented read-through caching deliberately combine return values with state changes. Splitting them can break essential atomicity; preserve such APIs when their contract makes the effect explicit.
