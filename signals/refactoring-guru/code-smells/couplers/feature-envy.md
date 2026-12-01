---
id: RG-CS-019
name: "Feature Envy"
summary: "An operation depends heavily on another module's domain knowledge while residing outside its natural owner."
source: ai
categories: ["architecture"]
architectureStyles: ["agnostic"]
languages: []
frameworks: []
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
  - title: "Refactoring.Guru — Feature Envy"
    link: https://refactoring.guru/smells/feature-envy
  - title: "Refactoring.Guru — Move Method"
    link: https://refactoring.guru/move-method
reporter: null
---

# Feature Envy

## Problem
A caller reconstructs policy from another object's or module's internal data.

## Consequences
Rules become duplicated and representation changes propagate to consumers.

## Detection
Trace data access and policy ownership; identify whether moving behavior would reduce knowledge of internals.

## Remediation
Move behavior toward the component that owns the data and invariants it uses most, updating call sites or preserving a narrow compatibility delegate when needed. Keep cross-domain orchestration in an appropriate coordinator.

## Exceptions
Orchestration, reporting and functional transformations may intentionally operate on external data.
