---
id: RG-CS-008
name: "Switch Statements"
summary: "The same variation axis drives repeated branching that must evolve in lockstep."
source: ai
categories: ["code-quality","architecture"]
architectureStyles: ["agnostic"]
languages: []
frameworks: []
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
  - title: "Refactoring.Guru — Switch Statements"
    link: https://refactoring.guru/smells/switch-statements
reporter: null
---

# Switch Statements

## Problem
Several operations independently dispatch on the same type or state discriminator.

## Consequences
New variants require scattered edits and omitted branches cause inconsistent behavior.

## Detection
Locate repeated dispatch and compare its evolution, exhaustiveness and policy ownership.

## Remediation
Centralize dispatch or use appropriate strategy, table-driven handling or exhaustive pattern matching.

## Exceptions
A single clear exhaustive match, especially over a closed union, is often preferable to polymorphism.
