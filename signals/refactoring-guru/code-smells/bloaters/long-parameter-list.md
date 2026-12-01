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

## Exceptions
Keep explicit parameters for pure operations or to preserve a useful narrow dependency surface. A giant options object can conceal rather than solve a poorly designed contract.
