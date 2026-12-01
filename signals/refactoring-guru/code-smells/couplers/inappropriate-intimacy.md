---
id: RG-CS-020
name: "Inappropriate Intimacy"
summary: "Modules depend on each other's implementation details beyond an intentional contract."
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
  - title: "Refactoring.Guru — Inappropriate Intimacy"
    link: https://refactoring.guru/smells/inappropriate-intimacy
  - title: "Refactoring.Guru — Move Field"
    link: https://refactoring.guru/move-field
reporter: null
---

# Inappropriate Intimacy

## Problem
Consumers access private conventions, internal state or unstable representation.

## Consequences
Internal changes break consumers and independent evolution becomes difficult.

## Detection
Inspect imports, field access, cyclic relationships and undocumented assumptions across boundaries.

## Remediation
Relocate state to the module that owns its invariants and primary consumers; expose intentional access through a stable contract. Update clients in a controlled migration while preserving initialization and mutation behavior.

## Exceptions
Closely related implementation units within a deliberately shared boundary may cooperate directly.
