---
id: RG-CS-006
name: "Alternative Classes with Different Interfaces"
summary: "Interchangeable implementations expose incompatible contracts without a meaningful reason."
source: ai
categories: ["architecture","types"]
architectureStyles: ["agnostic"]
languages: []
frameworks: []
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
  - title: "Refactoring.Guru — Alternative Classes with Different Interfaces"
    link: https://refactoring.guru/smells/alternative-classes-with-different-interfaces
reporter: null
---

# Alternative Classes with Different Interfaces

## Problem
Consumers must know implementation-specific method names or shapes for the same capability.

## Consequences
Substitution requires branching or repetitive adaptation.

## Detection
Compare consumer expectations, behavior and error semantics before treating implementations as equivalent.

## Remediation
Define a narrow shared capability or adapter where substitution is genuinely required.

## Exceptions
Different semantics or intentionally distinct external contracts do not require forced unification.
