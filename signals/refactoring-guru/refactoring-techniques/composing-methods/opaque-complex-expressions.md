---
id: RG-RT-002
name: "Opaque Complex Expressions"
summary: "Important business meaning is hidden inside difficult-to-read expressions."
source: ai
categories: ["code-quality"]
architectureStyles: ["agnostic"]
languages: ["agnostic"]
frameworks: ["agnostic"]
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
Inspect expressions that combine multiple predicates, nested ternaries, arithmetic conversions or transformations. Ask the reviewer to restate the intermediate concepts without relying on a comment; identify a specific ambiguous branch, unit, domain term or repeated subexpression. For example, `price * (1 - discount) * (1 + tax)` may benefit from named net-price and tax steps if their rounding rules differ; `a && b` rarely does. Check operator precedence, short-circuiting and whether proposed names reveal intent rather than merely mirroring syntax.

## Remediation
Extract meaningful, narrowly scoped intermediate values or pure predicates; for a complex conditional, **Decompose Conditional** into named condition and branch operations where that improves ownership. Preserve evaluation count, short-circuit behavior, rounding, null handling and mutation order. Test boundary inputs and side effects before moving expressions across branches.

## Exceptions
Compact mathematical formulas, recognizable idioms and expressions with a clear domain meaning can be easier to audit intact. Do not add single-use bindings that only rename syntax, or extract effectful expressions in a way that changes when they execute.
