---
id: RG-CS-004
name: "Long Parameter List"
summary: "A callable requires callers to coordinate a confusing set of arguments or reconstruct another object's data."
source: ai
categories: ["code-quality","api"]
architectureStyles: ["agnostic"]
languages: ["agnostic"]
frameworks: ["agnostic"]
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
  - title: "Refactoring.Guru — Long Parameter List"
    link: https://refactoring.guru/smells/long-parameter-list
  - title: "Refactoring.Guru — Introduce Parameter Object"
    link: https://refactoring.guru/introduce-parameter-object
  - title: "Refactoring.Guru — Preserve Whole Object"
    link: https://refactoring.guru/preserve-whole-object
  - title: "Refactoring.Guru — Replace Parameter with Explicit Methods"
    link: https://refactoring.guru/replace-parameter-with-explicit-methods
  - title: "Refactoring.Guru — Replace Parameter with Method Call"
    link: https://refactoring.guru/replace-parameter-with-method-call
  - title: "Refactoring.Guru — Builder"
    link: https://refactoring.guru/design-patterns/builder
reporter: null
---

# Long Parameter List

## Problem
The signature grows when algorithms are combined behind mode flags or object creation is moved to callers to reduce coupling. The smell appears when argument relationships and provenance become unclear: a shipping function taking street, city, postal code, country, service, priority and mode requires callers to assemble valid combinations repeatedly. Parameter count alone is not proof.

## Consequences
Callers may swap same-typed arguments, pass inconsistent configurations or omit a signature change. Preparation and validation are duplicated, and booleans may mask distinct operations.

## Detection
Examine several real call sites, not only the signature. Identify repeated argument groups, values extracted from one object, redundant derivatives and flags selecting mutually exclusive behavior. Verify an actual source of confusion or coupling. A mathematical function with several independent inputs or a fixed foreign interface may be clearer as explicit parameters.

## Remediation
**Replace Parameter with Method Call** when a value can be safely derived from an existing collaborator; use **Preserve Whole Object** for several values already owned by one stable object, provided this does not import unwanted dependency. **Introduce Parameter Object** for a cross-source coherent group; separate functions when flags represent separate algorithms. Check order, defaults, overloads, validation and compatibility with focused tests.

When a selector or mode argument actually chooses unrelated operations, **Replace Parameter with Explicit Methods**: expose descriptive operations with minimal parameters, rather than hiding distinct contracts behind one boolean or enum. For a derived argument, compute it inside the callee only when the callee legitimately owns the required context; otherwise explicit injection preserves a useful dependency boundary.

A **Builder** may make construction readable when options are numerous, order-sensitive or subject to conditional invariants; it does not automatically fix an incoherent group of required arguments. A small constructor, typed options object or dedicated factory may be clearer. Validate mandatory fields before producing a usable instance, rather than moving inconsistent combinations into a fluent API.

## Exceptions
Keep explicit parameters for pure operations or to preserve a useful narrow dependency surface. A giant options object can conceal rather than solve a poorly designed contract.
