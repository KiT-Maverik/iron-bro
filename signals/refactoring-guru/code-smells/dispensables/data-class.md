---
id: RG-CS-015
name: 'Data Class'
summary: 'An object exposes mostly data access while operations on its state live in external clients.'
source: ai
categories: ['architecture', 'code-quality']
architectureStyles: ['agnostic']
languages: ['agnostic']
frameworks: ['agnostic']
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 6, §6.4, p. 155 — data-only class design caveat'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
    - title: 'Refactoring.Guru — Data Class'
      link: https://refactoring.guru/smells/data-class
    - title: 'Refactoring.Guru — Self Encapsulate Field'
      link: https://refactoring.guru/self-encapsulate-field
    - title: 'Refactoring.Guru — Encapsulate Field'
      link: https://refactoring.guru/encapsulate-field
    - title: 'Refactoring.Guru — Encapsulate Collection'
      link: https://refactoring.guru/encapsulate-collection
    - title: 'Clean Code (2nd ed.), Chapter 12 — Objects and Data Structures: Data Abstraction; Data Transfer Objects, pp. 251–259'
      link: https://www.pearson.com/en-us/subject-catalog/p/clean-code-a-handbook-of-agile-software-craftsmanship-2nd-edition/P200000013239/9780135398579
reporter: null
---

# Data Class

## Problem

A class consists chiefly of fields and raw getters/setters while callers perform the meaningful operations on its data. The defining symptom is **behavior living outside the data owner**, not necessarily an existing invariant violation or mutable state. Such a class often begins as a small data holder and never gains the relevant domain behavior; clients then evolve into informal owners of its rules.

## Consequences

Business transformations, validation and update sequences become dispersed across consumers. Broad setters or mutable collections can further permit inconsistent state, but even an invariant-safe data object may lead clients to duplicate calculations and change in lockstep with its representation.

## Detection

Inspect the class alongside real consumers: do they read several properties to compute the same domain result, repeatedly update related fields or reconstruct the same rule? Find a concrete operation that would have a coherent owner in the class; do not diagnose merely because getters or immutable records exist. A DTO intentionally carrying data across an API boundary or a functional model with pure transformations outside the record is usually not this smell.

## Remediation

Use **Encapsulate Field** for public state when controlling mutation matters; **Encapsulate Collection** when external writes bypass collection rules. Apply **Extract Method** to isolate suitable client logic, then **Move Method** into the object when cohesive with its state and responsibility. After introducing useful behavior, consider **Remove Setting Method** or **Hide Method** for overly broad mutation/access APIs. Alternatively, maintain explicit pure domain functions in a functional architecture. Test serialization, mutation invariants and existing consumers before narrowing access.

## Exceptions

Chapter 12 of the second edition explicitly treats public-field DTOs, structured configuration and relational records as **deliberate data structures**, not broken OO objects. It distinguishes those from a behavior-bearing object whose getters/setters accidentally expose its private representation and invite outside clients to implement its policy. Evaluate the _intended role_, independent reason to change and ownership of real behavior; do not label a record as Data Class solely because it is transparent.
DTOs, event payloads, ORM projections, immutable data records and intentional functional data/behavior separation are valid. Do not force methods into data objects whose job is transparent transport or persistence.
