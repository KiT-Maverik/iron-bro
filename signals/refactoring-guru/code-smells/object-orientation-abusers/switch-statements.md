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
  - title: "Refactoring.Guru — Replace Type Code with Subclasses"
    link: https://refactoring.guru/replace-type-code-with-subclasses
  - title: "Refactoring.Guru — Replace Type Code with State/Strategy"
    link: https://refactoring.guru/replace-type-code-with-state-strategy
  - title: "Refactoring.Guru — Replace Conditional with Polymorphism"
    link: https://refactoring.guru/replace-conditional-with-polymorphism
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
If the same discriminator drives repeated behavior in multiple modules, define a cohesive home for each variant's behavior (for example explicit implementations or a strategy table), and migrate dispatch sites toward that home. Preserve exhaustive matching and state-transition rules; do not introduce subclass hierarchies to eliminate one clear local switch.

## Exceptions
A single clear exhaustive match, especially over a closed union, is often preferable to polymorphism.
