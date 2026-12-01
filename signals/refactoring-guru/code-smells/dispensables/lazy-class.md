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
If a class has no meaningful independent responsibility, move its members to the natural owner, redirect its consumers, then remove the redundant class. Preserve public compatibility or architectural boundaries where required.

## Exceptions
Thin adapters, stable public contracts and dependency injection boundaries can justify minimal implementation.
