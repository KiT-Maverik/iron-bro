---
id: RG-CS-007
name: 'Refused Bequest'
summary: 'A subtype inherits capabilities that do not fit its actual responsibilities or substitutability contract.'
source: ai
categories: ['architecture', 'types', 'code-quality']
architectureStyles: ['agnostic']
languages: ['agnostic']
frameworks: ['agnostic']
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
    - title: 'Refactoring.Guru — Refused Bequest'
      link: https://refactoring.guru/smells/refused-bequest
    - title: 'Refactoring.Guru — Push Down Field'
      link: https://refactoring.guru/push-down-field
    - title: 'Refactoring.Guru — Push Down Method'
      link: https://refactoring.guru/push-down-method
    - title: 'Refactoring.Guru — Replace Inheritance with Delegation'
      link: https://refactoring.guru/replace-inheritance-with-delegation
    - title: 'Clean Architecture (Robert C. Martin), Chapter 9 — Guiding the Use of Inheritance; The Square/Rectangle Problem (supplied PDF pp. 75–77)'
      link: https://www.pearson.com/en-us/subject-catalog/p/clean-architecture-a-craftsmans-guide-to-software-structure-and-design/P200000009528/9780134494166
    - title: 'Refactoring.Guru — Template Method'
      link: https://refactoring.guru/design-patterns/template-method
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 6, §6.3, pp. 144–147 — Liskov substitutability and inheritance contract; Ch. 24 §24.2 pp. 567–568 — subclass inherits mostly unused capabilities'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
reporter: null
---

# Refused Bequest

## Problem

Inheritance is chosen to reuse convenient parent implementation although the subtype is not a full conceptual specialization. An inherited operation may simply never be used, or the subtype may override it to throw, no-op or weaken its contract. The source includes **unused inherited members** even without an observed exception; runtime failures are not required to notice the mismatch.

## Consequences

The public shape misleads clients about supported operations and burdens implementations with irrelevant state. When consumers do call unsupported members, substitution can fail at runtime or produce inconsistent behavior; unused members make the hierarchy harder to navigate.

## Detection

Map inherited fields and methods to the subtype's legitimate responsibilities. Check for unused inherited API, unsupported-operation overrides, empty hooks and weakened pre/postconditions. Test the behavior expected by actual base-type clients. Check not only whether inherited methods exist, but whether a subtype preserves the base contract's observable postconditions and invariants. For example, a mutable `Rectangle` client may set width and height independently; if a `Square` subtype silently couples both setters, the same client assertion can fail without any missing or unsupported method. For example, a ReadOnlyRepository subclass that throws on save violates a base repository contract promising writes; a framework subtype inheriting unused optional hooks may still be supported.

## Remediation

If the two entities share implementation but not subtype meaning, apply **Replace Inheritance with Delegation** and expose only supported capabilities. If there is a genuine shared abstraction but the parent is oversized, **Extract Superclass** for members both types really need and adjust the hierarchy. Narrow capability interfaces can improve callers' static expectations. Verify base-type consumers, serialization and override behavior after restructuring.

Where inheritance is otherwise correct but one member belongs to only a subset of subtypes, **Push Down Field** or **Push Down Method** into those subtypes and adjust constructors and callers. If the subclass is not substitutable for its parent, prefer **Replace Inheritance with Delegation** instead; moving a public method down must not break supported base-type consumers. Where two concepts only appear structurally related, redesign the common contract around genuinely shared operations or use independent types rather than forcing a false subtype. Add consumer-level tests that run the same valid operations and expected invariants against each implementation.

## Exceptions

Abstract framework hooks, explicitly optional capabilities and stable inherited contracts can justify seemingly unused methods. Do not replace inheritance with delegation if it breaks useful substitutability merely to remove method surface.

**Clean Architecture source note (Chapter 9):** Robert C. Martin, _Clean Architecture_, Chapter 9 (supplied PDF pp. 75–77; Figures 9.1–9.2), contrasts substitutable `PersonalLicense`/`BusinessLicense` implementations with a mutable `Square` inheriting independently mutable `Rectangle` width and height. The latter breaks the client's expected behavior despite exposing the inherited methods. This supports the existing refused-bequest / invalid subtype-contract signal; it does **not** imply that all geometrical square/rectangle models, immutable value objects, or interface inheritance are defective.
