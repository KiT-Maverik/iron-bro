---
id: RG-CS-003
name: 'Primitive Obsession'
summary: 'Primitive values, type codes or string-keyed structures stand in for domain concepts whose rules should be explicit.'
source: ai
categories: ['types', 'code-quality']
architectureStyles: ['agnostic']
languages: ['agnostic']
frameworks: ['agnostic']
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
    - title: 'Dan Bergh Johnsson et al., Secure by Design (2019), Ch. 5 §§5.1–5.3; Ch. 12 §§12.1, 12.6–12.8 — domain values with missing semantic constraints'
      link: 'https://www.manning.com/books/secure-by-design'
    - title: 'Refactoring.Guru — Primitive Obsession'
      link: https://refactoring.guru/smells/primitive-obsession
    - title: 'Refactoring.Guru — Replace Data Value with Object'
      link: https://refactoring.guru/replace-data-value-with-object
    - title: 'Refactoring.Guru — Replace Type Code with Class'
      link: https://refactoring.guru/replace-type-code-with-class
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 24 §24.2 p. 567 — primitive domain values lacking distinct type'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
reporter: null
---

# Primitive Obsession

## Problem

A domain concept is represented only by raw strings, numbers, flags or ad hoc constants because adding a primitive seems cheap. The source identifies three forms: values such as currency or phone numbers that merit explicit behavior; integers/strings used as **type codes**; and heterogeneous arrays accessed through string field names. The issue arises when callers repeatedly reconstruct meaning and constraints, not merely when primitives are present.

## Consequences

Similar scalar types permit semantic mix-ups and scattered validation. Repeated dispatch on type codes can leave variants inconsistent; index-based pseudo-objects spread an implicit data schema across consumers.

## Detection

Trace creation, transformations, validation and use of a suspect value. Confirm concrete evidence such as mixed-up units, repeated format checks, distributed role-code branching or string keys standing in for stable fields. Determine whether schema validation, branded types, exhaustive unions or explicit records already solve the concern. **TY-009** specifically covers interchangeable domain primitives: do not report both IDs for the same mistake; use this broader signal for additional type-code/field-simulation mechanisms.

## Remediation

Use **Replace Data Value with Object** or a small validated value type when domain behavior/invariants are real. Use **Introduce Parameter Object** or **Preserve Whole Object** for cohesive argument groups. For type codes, **Replace Type Code with Class** expresses the concept; **Replace Type Code with Subclasses** or **State/Strategy** is warranted when behavior varies, while a closed union and exhaustive match may be simpler. For heterogeneous positional data, **Replace Array with Object** gives fields names. Keep boundary serialization explicit and test invalid inputs and all variants.

## Exceptions

Raw values suit local counters, arithmetic, well-defined wire formats and simple options. Do not invent wrapper classes, inheritance or factories where no important constraint or behavior is lost.
