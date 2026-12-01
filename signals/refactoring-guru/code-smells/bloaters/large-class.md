---
id: RG-CS-002
name: "Large Class"
summary: "A class accumulates responsibilities and state that change for different reasons."
source: ai
categories: ["architecture","code-quality"]
architectureStyles: ["agnostic"]
languages: ["agnostic"]
frameworks: ["agnostic"]
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
  - title: "Refactoring.Guru — Large Class"
    link: https://refactoring.guru/smells/large-class
  - title: "Refactoring.Guru — Extract Class"
    link: https://refactoring.guru/extract-class
  - title: "Refactoring.Guru — Extract Subclass"
    link: https://refactoring.guru/extract-subclass
  - title: "Refactoring.Guru — Extract Interface"
    link: https://refactoring.guru/extract-interface
  - title: "Refactoring.Guru — Mediator"
    link: https://refactoring.guru/design-patterns/mediator
reporter: null
---

# Large Class

## Problem
An initially focused class attracts unrelated features because it already has access to convenient state and collaborators. The mechanism is responsibility accumulation, not a raw count of lines or methods. An Account class that enforces account invariants, formats reports and sends emails may contain separable policies.

## Consequences
Unrelated changes touch the same owner and can interfere; tests need dependencies that the targeted operation does not use. Callers may become coupled to excessive state, and behavior may be duplicated because responsibility boundaries are hard to identify.

## Detection
Group methods by the fields they use and the business or technical reasons they change. Look for clusters with little shared state, rare feature-specific fields and consumers that require only a small portion of the interface. Verify with change requests or representative commits, rather than equating a large cohesive aggregate with a defect. **AR-005** covers broad under-decomposition and **FE-001** covers monolithic UI components; for the same class with the same root cause, select the most diagnostic signal and report it only once.

## Remediation
Use **Extract Class** for coherent responsibilities with their own state. **Extract Subclass** can isolate genuine variants or infrequently used behavior, but consider composition when subtype semantics are weak. **Extract Interface** can provide narrow client views even when implementation remains centralized. For presentation classes, extracting domain state may require **Duplicate Observed Data** with explicit synchronization. Test preserved invariants, public behavior and lifecycle before moving state.

Apply **Extract Subclass** only when behavior constitutes a real, substitutable variant rather than an optional feature flag; composition or a collaborator is often safer. **Extract Interface** provides a focused client-facing capability but does not by itself split the large implementation, so evaluate responsibility ownership separately.

A **Mediator** may isolate collaboration logic when many independent peers coordinate through a central component, but adding one giant coordinator can create a different **Large Class**. Verify that responsibilities, state ownership and change reasons remain cohesive. Prefer several focused mediators or direct collaboration when there is no complex peer relationship.

## Exceptions
A generated model, stable integration facade or cohesive domain aggregate can legitimately be large. Splitting a shared invariant across multiple objects may be worse than retaining one owner.
