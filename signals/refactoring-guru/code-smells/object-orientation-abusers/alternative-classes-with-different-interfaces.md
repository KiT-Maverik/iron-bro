---
id: RG-CS-006
name: "Alternative Classes with Different Interfaces"
summary: "Alternative implementations of the same capability impose inconsistent interfaces on consumers."
source: ai
categories: ["architecture","types","code-quality"]
architectureStyles: ["agnostic"]
languages: ["agnostic"]
frameworks: ["agnostic"]
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
  - title: "Refactoring.Guru — Alternative Classes with Different Interfaces"
    link: https://refactoring.guru/smells/alternative-classes-with-different-interfaces
  - title: "Refactoring.Guru — Add Parameter"
    link: https://refactoring.guru/add-parameter
  - title: "Refactoring.Guru — Rename Method"
    link: https://refactoring.guru/rename-method
  - title: "Refactoring.Guru — Parameterize Method"
    link: https://refactoring.guru/parameterize-method
  - title: "Refactoring.Guru — Extract Superclass"
    link: https://refactoring.guru/extract-superclass
  - title: "Refactoring.Guru — Extract Interface"
    link: https://refactoring.guru/extract-interface
reporter: null
---

# Alternative Classes with Different Interfaces

## Problem
Two classes were built independently to perform comparable work but expose different method names, parameter contracts or return conventions. Consumers that should be able to substitute one implementation for another instead know both interfaces. This differs from two classes that merely look similar while intentionally serving different domains.

## Consequences
Clients duplicate adaptation code or conditionally branch on implementation type. Equivalent fixes may be applied only to one class, obscuring which behavior is authoritative and preventing meaningful interchangeability.

## Detection
Find clients switching between candidate classes; compare their observable behavior, error handling, side effects and lifecycle, not just similarly named methods. Confirm that at least one real use case requires interchangeability or that both reimplement one coherent capability. If one is a different protocol or external library with incompatible contracts, unification may be impractical. Distinguish **AR-008**: if the core issue is a second unnecessary implementation, report it once rather than raising both signals.

## Remediation
Use **Rename Method** for identical semantics under different names. **Move Method**, **Add Parameter** or **Parameterize Method** can align capabilities and signatures when their behavior truly matches. For shared partial implementations, **Extract Superclass** is a source technique; in codebases without an appropriate subtype relationship, a narrow interface or adapter may be safer. Consider retiring one redundant class only after mapping consumers and verifying behavior with the same contract tests.

When actual clients require interchangeable capabilities, **Extract Interface** for the smallest common behavior and implement it consistently, or use adapters for external implementations. **Add Parameter** only for genuinely missing input; **Rename Method** only for equivalent operations, and **Parameterize Method** only where a real input is the remaining difference. A common superclass requires substitutability, not just similar signatures.

## Exceptions
Separate public libraries may need different APIs; adapters can be less disruptive than forcing a common class. Do not erase meaningful semantic differences or create inheritance purely to reduce the number of interfaces.
