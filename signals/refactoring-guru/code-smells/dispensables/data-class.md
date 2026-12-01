---
id: RG-CS-015
name: "Data Class"
summary: "A mutable data holder exposes invariants that unrelated consumers must enforce themselves."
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
  - title: "Refactoring.Guru — Data Class"
    link: https://refactoring.guru/smells/data-class
  - title: "Refactoring.Guru — Self Encapsulate Field"
    link: https://refactoring.guru/self-encapsulate-field
  - title: "Refactoring.Guru — Encapsulate Field"
    link: https://refactoring.guru/encapsulate-field
  - title: "Refactoring.Guru — Encapsulate Collection"
    link: https://refactoring.guru/encapsulate-collection
reporter: null
---

# Data Class

## Problem
Behavior that protects a domain object's consistency is scattered among callers.

## Consequences
Invalid state and inconsistent updates can occur.

## Detection
Identify mutable fields, repeated invariant checks and operations that bypass intended rules.

## Remediation
Put invariant checks and permitted updates behind a deliberate domain boundary. Replace direct writes with validated operations; expose read-only views or narrow modification methods for collections so callers cannot bypass invariants. Within the owning class, use internal accessors only when they centralize real lazy initialization, normalization or validation—do not generate boilerplate getters for every private field.

## Exceptions
DTOs, projections, immutable records and functional architectures legitimately separate data and behavior.
