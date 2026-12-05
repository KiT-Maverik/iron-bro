---
id: RG-CS-002
name: 'Large Class'
summary: 'A class accumulates responsibilities and state that change for different reasons.'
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
    - title: 'Refactoring.Guru — Large Class'
      link: https://refactoring.guru/smells/large-class
    - title: 'Refactoring.Guru — Extract Class'
      link: https://refactoring.guru/extract-class
    - title: 'Refactoring.Guru — Extract Subclass'
      link: https://refactoring.guru/extract-subclass
    - title: 'Refactoring.Guru — Extract Interface'
      link: https://refactoring.guru/extract-interface
    - title: 'Clean Code (2nd ed.), Chapter 13 — Clean Classes: HoldingService responsibilities and change-driven decomposition, pp. 267–285'
      link: https://www.pearson.com/en-us/subject-catalog/p/clean-code-a-handbook-of-agile-software-craftsmanship-2nd-edition/P200000013239/9780135398579
    - title: 'Clean Code (2nd ed.), Chapter 19 — SRP: Employee methods owned by finance, HR and DB actors, pp. 342–347'
      link: https://www.pearson.com/en-us/subject-catalog/p/clean-code-a-handbook-of-agile-software-craftsmanship-2nd-edition/P200000013239/9780135398579
    - title: 'William J. Brown et al., AntiPatterns (1998), Ch. 5 — The Blob (source PDF pp. 42–48)'
      link: https://www.wiley-vch.de/en/areas-interest/computing-computer-sciences/computer-science-17cs/object-technologies-17cs6/antipatterns-978-0-471-19713-3
    - title: 'Steven van Deursen and Mark Seemann, Dependency Injection: Principles, Practices, and Patterns (Manning, 2019), Ch. 6 §6.1 — Constructor Over-injection, pp. 164–179'
      link: https://www.manning.com/books/dependency-injection-principles-practices-patterns
    - title: 'Refactoring.Guru — Mediator'
      link: https://refactoring.guru/design-patterns/mediator
reporter: null
---

# Large Class

## Problem

An initially focused class attracts unrelated features because it already has access to convenient state and collaborators. The mechanism is responsibility accumulation, not a raw count of lines or methods. An Account class that enforces account invariants, formats reports and sends emails may contain separable policies.

## Consequences

Unrelated changes touch the same owner and can interfere; tests need dependencies that the targeted operation does not use. Callers may become coupled to excessive state, and behavior may be duplicated because responsibility boundaries are hard to identify.

## Detection

**DI constructor-overinjection cue (van Deursen & Seemann, Ch. 6):** Count injected _distinct services_ as a reason to inspect a class, not as a scoring threshold or defect. Trace which methods use which collaborators, their distinct change drivers, and whether a coherent group (for example fulfillment and location services) belongs behind a meaningful domain facade. At application boundaries a coarse-grained orchestrator can justifiably coordinate many independent services. Replacing constructor arguments with property injection or a catch-all parameter bag conceals the same responsibility problem instead of fixing it. Do not issue this and RG-CS-004 separately for the same underlying SRP violation.

The second-edition SRP example has Employee calculate pay for accounting, report hours for HR, and persist records for database operations. The problem is a demonstrated collision between distinct _actors' reasons to change_, not a class merely containing three methods. Trace who specifies each behavior and whether changing one creates an unintended regression or repeated coordination in the others.

Chapter 13 examines a library `HoldingService` with only a handful of public methods but multiple possible business-policy change drivers, so file length and method count do not decide cohesion. Inspect implementation-level decisions such as return lateness, fine strategies and checkout periods, rather than judging the public UML view alone. The chapter explicitly recommends waiting for a real new requirement before speculative splitting, and warns that one-class-per-trivial-method extremes can be overengineering.
Group methods by the fields they use and the business or technical reasons they change. Look for clusters with little shared state, rare feature-specific fields and consumers that require only a small portion of the interface. Verify with change requests or representative commits, rather than equating a large cohesive aggregate with a defect. **AR-005** covers broad under-decomposition and **FE-001** covers monolithic UI components; for the same class with the same root cause, select the most diagnostic signal and report it only once.

## Remediation

Use **Extract Class** for coherent responsibilities with their own state. **Extract Subclass** can isolate genuine variants or infrequently used behavior, but consider composition when subtype semantics are weak. **Extract Interface** can provide narrow client views even when implementation remains centralized. For presentation classes, extracting domain state may require **Duplicate Observed Data** with explicit synchronization. Test preserved invariants, public behavior and lifecycle before moving state.

Apply **Extract Subclass** only when behavior constitutes a real, substitutable variant rather than an optional feature flag; composition or a collaborator is often safer. **Extract Interface** provides a focused client-facing capability but does not by itself split the large implementation, so evaluate responsibility ownership separately.

A **Mediator** may isolate collaboration logic when many independent peers coordinate through a central component, but adding one giant coordinator can create a different **Large Class**. Verify that responsibilities, state ownership and change reasons remain cohesive. Prefer several focused mediators or direct collaboration when there is no complex peer relationship.

## Exceptions

A generated model, stable integration facade or cohesive domain aggregate can legitimately be large. Splitting a shared invariant across multiple objects may be worse than retaining one owner.
