---
id: RG-CS-018
name: "Speculative Generality"
summary: "Extensibility is implemented for hypothetical needs at material current cost."
source: ai
categories: ["architecture","code-quality"]
architectureStyles: ["agnostic"]
languages: []
frameworks: []
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
  - title: "Refactoring.Guru — Speculative Generality"
    link: https://refactoring.guru/smells/speculative-generality
reporter: null
---

# Speculative Generality

## Problem
Unused hooks, options or abstraction layers anticipate unconfirmed variants.

## Consequences
Complexity grows and untested paths can obscure current behavior.

## Detection
Trace extension points to actual consumers, requirements or credible near-term commitments; assess maintenance cost.

## Remediation
Remove unsupported generality or defer it behind a simple stable boundary.

## Exceptions
Published extension contracts and explicitly funded future requirements may justify preparation.
