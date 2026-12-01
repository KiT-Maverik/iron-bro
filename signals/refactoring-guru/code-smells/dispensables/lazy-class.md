---
id: RG-CS-017
name: "Lazy Class"
summary: "An abstraction introduces a boundary without useful responsibility or isolation."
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
  - title: "Refactoring.Guru — Lazy Class"
    link: https://refactoring.guru/smells/lazy-class
  - title: "Refactoring.Guru — Inline Class"
    link: https://refactoring.guru/inline-class
  - title: "Refactoring.Guru — Replace Subclass with Fields"
    link: https://refactoring.guru/replace-subclass-with-fields
reporter: null
---

# Lazy Class

## Problem
A class or module adds navigation and maintenance overhead but supplies no meaningful behavior or contract.

## Consequences
Readers must traverse extra layers for trivial operations.

## Detection
Inspect consumers and the abstraction's policy, isolation, substitution and lifecycle responsibilities.

## Remediation
Where subclasses differ only by fixed data and have no meaningful behavior, collapse the hierarchy into one suitable class or a simple value representation with explicit configuration fields. Remove extra forwarding and initialization classes only after checking callers, public contracts and actual variation.

## Exceptions
Thin adapters, stable public contracts and dependency injection boundaries can justify minimal implementation.
