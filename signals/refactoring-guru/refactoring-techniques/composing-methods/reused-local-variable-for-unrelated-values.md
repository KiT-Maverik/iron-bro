---
id: RG-RT-003
name: "Local Variable Reused for Unrelated Values"
summary: "One local variable changes semantic meaning during a routine."
source: ai
categories: ["code-quality"]
architectureStyles: ["agnostic"]
languages: ["agnostic"]
frameworks: ["agnostic"]
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
  - title: "Refactoring.Guru — Split Temporary Variable"
    link: https://refactoring.guru/split-temporary-variable
reporter: null
---

# Local Variable Reused for Unrelated Values

## Problem
The same mutable binding represents distinct concepts at different points in the flow.

## Consequences
A reader must track hidden changes of meaning, and later edits can use the wrong value.

## Detection
Trace a mutable local through assignments and reads, recording what it represents at each point. Flag a binding if it holds conceptually unrelated values—for example, `result` first stores a parsed request and later a database response—and a later use depends on remembering which role it currently has. Check scopes and branches: reusing a loop accumulator for the same quantity is not this issue, even if its numeric value changes.

## Remediation
Create independently named bindings such as `parsedRequest` and `savedRecord`, and rewrite references based on the intended role; use narrower scopes where possible. Verify assignment timing, conditions, side effects and any captures by closures before removing the old variable. This refactoring is about preserving meaning, not forcing immutable syntax everywhere.

## Exceptions
Loop indices, running totals, state-machine variables and intentionally updated values retain the same semantic role across writes. Do not split a variable merely because it is reassigned.
