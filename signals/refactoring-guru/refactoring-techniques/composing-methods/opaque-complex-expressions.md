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
  - title: "Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 7, §§7.1–7.2, pp. 162–169 — hide complexity behind clear operations; Ch. 15, §15.1, pp. 357–359 — named predicates for complicated conditional decisions; Ch. 19 §19.1 pp. 434–439 — named predicates and readable boolean comparisons"
    link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
  - title: "Refactoring.Guru — Extract Variable"
    link: https://refactoring.guru/extract-variable
  - title: "Refactoring.Guru — Decompose Conditional"
    link: https://refactoring.guru/decompose-conditional
reporter: null
---

# Opaque Complex Expressions

## Problem
An expression combines multiple transformations, units or decisions in a form that hides intermediate domain meaning. A reviewer must mentally reconstruct which intermediate values are being compared or rounded, and the code gives no useful names for those steps. This is about *obscured intent*, not a fixed operator count.

## Consequences
Incorrect precedence, grouping or conversion can survive review because the intended intermediate result is unclear. Reusing the same calculation elsewhere may duplicate an unrecognized business rule.

## Detection
Inspect expressions that combine multiple predicates, nested ternaries, arithmetic conversions or transformations. Ask the reviewer to restate the intermediate concepts without relying on a comment; identify a specific ambiguous branch, unit, domain term or repeated subexpression. For example, `price * (1 - discount) * (1 + tax)` may benefit from named net-price and tax steps if their rounding rules differ; `a && b` rarely does. Check operator precedence, short-circuiting and whether proposed names reveal intent rather than merely mirroring syntax.

## Remediation
Extract meaningful, narrowly scoped intermediate values or pure predicates; for a complex conditional, **Decompose Conditional** into named condition and branch operations where that improves ownership. Preserve evaluation count, short-circuit behavior, rounding, null handling and mutation order. Test boundary inputs and side effects before moving expressions across branches.

## Exceptions
Compact mathematical formulas, recognizable idioms and expressions with a clear domain meaning can be easier to audit intact. Do not add single-use bindings that only rename syntax, or extract effectful expressions in a way that changes when they execute.
