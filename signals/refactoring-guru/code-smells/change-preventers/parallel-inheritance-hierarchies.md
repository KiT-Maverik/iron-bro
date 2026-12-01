---
id: RG-CS-011
name: "Parallel Inheritance Hierarchies"
summary: "Adding a subtype in one hierarchy routinely requires a corresponding subtype elsewhere."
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
  - title: "Refactoring.Guru — Parallel Inheritance Hierarchies"
    link: https://refactoring.guru/smells/parallel-inheritance-hierarchies
reporter: null
---

# Parallel Inheritance Hierarchies

## Problem
Independent class trees encode the same variation axis.

## Consequences
Variants drift and maintenance scales with the number of synchronized hierarchies.

## Detection
Trace recent variant additions and identify mandatory one-to-one subclass changes.

## Remediation
Share the variation model or use composition and explicit registration where appropriate.

## Exceptions
Independent hierarchies with genuinely distinct semantics or generated mappings may be justified.
