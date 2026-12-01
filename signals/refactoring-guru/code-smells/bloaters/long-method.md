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
  - title: "Refactoring.Guru — Extract Method"
    link: https://refactoring.guru/extract-method
  - title: "Refactoring.Guru — Replace Method with Method Object"
    link: https://refactoring.guru/replace-method-with-method-object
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
Identify a cohesive sub-operation, make its inputs and outputs explicit, and replace the original block with a well-named call. When interdependent locals prevent extraction, introduce a short-lived calculation context with focused operations rather than leaking state into the public API; preserve evaluation order and test the behavior.

## Exceptions
A linear algorithm or cohesive transaction may be clearer in one routine; length alone is insufficient.
