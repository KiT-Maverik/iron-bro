---
id: RG-RT-002
name: 'Opaque Complex Expressions'
summary: 'Important business meaning is hidden inside difficult-to-read expressions.'
source: ai
categories: ['code-quality']
architectureStyles: ['agnostic']
languages: ['agnostic']
frameworks: ['agnostic']
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 7, §§7.1–7.2, pp. 162–169; Ch. 15, §15.1, pp. 357–359; Ch. 19 §19.1 pp. 434–439; Ch. 24 §24.3 p. 572 — clarify complex boolean expressions; Ch. 26 §26.4 pp. 630–632; Ch. 31 §31.5 pp. 750,759–760; Ch. 34 §34.7 pp. 848–849'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
    - title: 'Refactoring.Guru — Extract Variable'
      link: https://refactoring.guru/extract-variable
    - title: 'Refactoring.Guru — Decompose Conditional'
      link: https://refactoring.guru/decompose-conditional
reporter: null
---

# Opaque Complex Expressions

## Problem

An expression combines multiple transformations, units or decisions in a form that hides intermediate domain meaning. A reviewer must mentally reconstruct which intermediate values are being compared or rounded, and the code gives no useful names for those steps. This is about _obscured intent_, not a fixed operator count.

## Consequences

Incorrect precedence, grouping or conversion can survive review because the intended intermediate result is unclear. Reusing the same calculation elsewhere may duplicate an unrecognized business rule.

## Detection

Inspect expressions that combine multiple predicates, nested ternaries, arithmetic conversions or transformations. Ask the reviewer to restate the intermediate concepts without relying on a comment; identify a specific ambiguous branch, unit, domain term or repeated subexpression. For example, `price * (1 - discount) * (1 + tax)` may benefit from named net-price and tax steps if their rounding rules differ; `a && b` rarely does. Check operator precedence, short-circuiting and whether proposed names reveal intent rather than merely mirroring syntax.

**Actionable threshold:** Name the exact ambiguous business intermediate, unit, rounding boundary or alternative branch interpretation, and give an input/change that would expose the ambiguity or regression risk. If the expression is a recognizable formula and the supposed improvement is only a personal preference for more variables, **do not report**. Distinguish AR-020's truly redundant temporary bindings: extracting one meaningful domain concept can improve clarity, while inserting syntactic aliases can make the result worse. Do not recommend a refactor until equivalence, evaluation order and precision are testable.

## Remediation

Extract meaningful, narrowly scoped intermediate values or pure predicates; for a complex conditional, **Decompose Conditional** into named condition and branch operations where that improves ownership. Preserve evaluation count, short-circuit behavior, rounding, null handling and mutation order. Test boundary inputs and side effects before moving expressions across branches.

## Exceptions

Compact mathematical formulas, recognizable idioms and expressions with a clear domain meaning can be easier to audit intact. Do not add single-use bindings that only rename syntax, or extract effectful expressions in a way that changes when they execute.
