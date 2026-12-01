---
id: RG-RT-014
name: "Repeated Null-Specific Behavior"
summary: "Clients repeatedly implement the same missing-value fallback around an optional collaborator."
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
  - title: "Refactoring.Guru — Introduce Null Object"
    link: https://refactoring.guru/introduce-null-object
reporter: null
---

# Repeated Null-Specific Behavior

## Problem
Many callers branch on absence and duplicate safe default behavior, creating inconsistent handling.

## Consequences
Fallback logic drifts and calls become crowded with repetitive checks.

## Detection
Find repeated null-handling branches for the same role; confirm they express a consistent behavior rather than distinct domain outcomes.

## Remediation
Where behavior is stable and meaningful, supply a focused no-op or neutral collaborator implementing the expected contract, or centralize a default operation. Keep optionality explicit if absence is meaningful.

## Exceptions
Missing data that signifies an error, permission denial or distinct outcome should not be silently replaced with a no-op object.
