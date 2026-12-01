---
id: RG-RT-003
name: "Local Variable Reused for Unrelated Values"
summary: "One local variable changes semantic meaning during a routine."
source: ai
categories: ["code-quality"]
architectureStyles: ["agnostic"]
languages: []
frameworks: []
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
Follow assignments and later reads: flag reassignments that change a variable's conceptual role, not ordinary loop counters or accumulators.

## Remediation
Introduce separately named locals for each semantic role and update references to each value while preserving execution order.

## Exceptions
Counters, accumulators and intentional state transitions may legitimately change values without changing meaning.
