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
Inline or consolidate the abstraction if no meaningful boundary is lost.

## Exceptions
Thin adapters, stable public contracts and dependency injection boundaries can justify minimal implementation.
