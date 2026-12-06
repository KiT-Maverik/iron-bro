---
id: RG-RT-003
name: 'Local Variable Reused for Unrelated Values'
summary: 'One local variable changes semantic meaning during a routine.'
source: ai
categories: ['code-quality']
architectureStyles: ['agnostic']
languages: ['agnostic']
frameworks: ['agnostic']
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
    - title: 'Refactoring.Guru — Split Temporary Variable'
      link: https://refactoring.guru/split-temporary-variable
    - title: 'Dan Vanderkam, Effective TypeScript (2nd ed., 2024), Item 19 — Use Different Variables for Different Types'
      link: https://github.com/danvk/effective-typescript/blob/main/samples/ch-inference/one-var-one-type.md
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 10, §10.8, pp. 255–257 — one variable per semantic role; Ch. 24 §24.3 p. 571 — split variables by semantic use'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
reporter: null
---

# Local Variable Reused for Unrelated Values

## Problem

One mutable local binding is assigned values belonging to **different semantic roles**, such as a parsed request followed by a persistence result. The variable name stays the same even though later statements need to interpret it differently.

## Consequences

A later edit can read the wrong phase's value or make assumptions from its original type or meaning. Branch-specific assignments can make debugging and review harder than using distinct local names.

## Detection

Trace a mutable local through assignments and reads, recording what it represents at each point. Flag a binding if it holds conceptually unrelated values—for example, `result` first stores a parsed request and later a database response—and a later use depends on remembering which role it currently has. Check scopes and branches: reusing a loop accumulator for the same quantity is not this issue, even if its numeric value changes.

## Remediation

Create independently named bindings such as `parsedRequest` and `savedRecord`, and rewrite references based on the intended role; use narrower scopes where possible. Verify assignment timing, conditions, side effects and any captures by closures before removing the old variable. This refactoring is about preserving meaning, not forcing immutable syntax everywhere.

## Exceptions

Loop indices, running totals, state-machine variables and intentionally updated values retain the same semantic role across writes. Do not split a variable merely because it is reassigned.
