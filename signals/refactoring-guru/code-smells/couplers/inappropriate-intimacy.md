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
Expose a narrow supported contract and reorganize responsibilities to remove unnecessary mutual knowledge.

## Exceptions
Closely related implementation units within a deliberately shared boundary may cooperate directly.
