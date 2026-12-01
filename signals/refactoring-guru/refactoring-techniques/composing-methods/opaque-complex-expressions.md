---
id: RG-RT-002
name: "Opaque Complex Expressions"
summary: "Important business meaning is hidden inside difficult-to-read expressions."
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
  - title: "Refactoring.Guru — Extract Variable"
    link: https://refactoring.guru/extract-variable
  - title: "Refactoring.Guru — Decompose Conditional"
    link: https://refactoring.guru/decompose-conditional
reporter: null
---

# Opaque Complex Expressions

## Problem
Nested arithmetic, boolean or transformation expressions bury intermediate concepts in one line.

## Consequences
Mistakes become harder to review and repeated subexpressions are difficult to explain.

## Detection
Check whether the expression requires mentally reconstructing intermediate steps; verify the proposed intermediate names clarify concepts rather than restate syntax.

## Remediation
For a long or intricate condition, extract named pure predicates for the decision and separate the work performed on each branch. For other dense expressions, name meaningful subexpressions locally or in focused helpers while preserving evaluation order, short-circuiting and side effects.

## Exceptions
Short familiar expressions and expressions where temporary variables obscure rather than clarify the flow should stay inline.
