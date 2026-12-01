---
id: RG-RT-013
name: "Excessive Conditional Nesting"
summary: "Nested conditions bury the successful path or make edge cases difficult to follow."
source: ai
categories: ["code-quality"]
architectureStyles: ["agnostic"]
languages: []
frameworks: []
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
  - title: "Refactoring.Guru — Replace Nested Conditional with Guard Clauses"
    link: https://refactoring.guru/replace-nested-conditional-with-guard-clauses
reporter: null
---

# Excessive Conditional Nesting

## Problem
Unrelated preconditions nest multiple blocks rather than establishing clear early exits.

## Consequences
Reading the main operation requires tracing many scopes and exceptions are easy to overlook.

## Detection
Map branches and side effects; check whether failures or exceptional cases can exit early without changing semantics.

## Remediation
Handle invalid or exceptional preconditions with explicit early returns or throws, then keep the main path at a shallow indentation level. Use named guards and tests to preserve behavior.

## Exceptions
Nested branches representing genuine hierarchical decisions can be clearer than many early exits.
