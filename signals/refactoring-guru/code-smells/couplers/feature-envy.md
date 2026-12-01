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
Place the policy with its rightful owner or expose a focused capability.

## Exceptions
Orchestration, reporting and functional transformations may intentionally operate on external data.
