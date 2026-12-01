---
id: RG-CS-001
name: "Long Method"
summary: "A routine combines steps that are difficult to reason about independently."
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
  - title: "Refactoring.Guru — Long Method"
    link: https://refactoring.guru/smells/long-method
reporter: null
---

# Long Method

## Problem
Control flow, mutation and unrelated processing accumulate in a single routine.

## Consequences
Reviewers miss paths and small changes become risky.

## Detection
Trace inputs, branches, state changes and outputs; look for independently meaningful steps whose extraction reduces cognitive load.

## Remediation
Extract cohesive operations or simplify control flow while preserving behavior with tests.

## Exceptions
A linear algorithm or cohesive transaction may be clearer in one routine; length alone is insufficient.
