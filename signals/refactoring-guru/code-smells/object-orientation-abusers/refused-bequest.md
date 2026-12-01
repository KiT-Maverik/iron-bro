---
id: RG-CS-007
name: "Refused Bequest"
summary: "A subtype inherits capabilities that do not fit its actual responsibilities or substitutability contract."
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
  - title: "Refactoring.Guru — Refused Bequest"
    link: https://refactoring.guru/smells/refused-bequest
  - title: "Refactoring.Guru — Push Down Field"
    link: https://refactoring.guru/push-down-field
  - title: "Refactoring.Guru — Push Down Method"
    link: https://refactoring.guru/push-down-method
  - title: "Refactoring.Guru — Replace Inheritance with Delegation"
    link: https://refactoring.guru/replace-inheritance-with-delegation
  - title: "Refactoring.Guru — Template Method"
    link: https://refactoring.guru/design-patterns/template-method
reporter: null
---

# Refused Bequest

## Problem
Inheritance is chosen to reuse convenient parent implementation although the subtype is not a full conceptual specialization. An inherited operation may simply never be used, or the subtype may override it to throw, no-op or weaken its contract. The source includes **unused inherited members** even without an observed exception; runtime failures are not required to notice the mismatch.

## Consequences
The public shape misleads clients about supported operations and burdens implementations with irrelevant state. When consumers do call unsupported members, substitution can fail at runtime or produce inconsistent behavior; unused members make the hierarchy harder to navigate.

## Detection
Map inherited fields and methods to the subtype's legitimate responsibilities. Check for unused inherited API, unsupported-operation overrides, empty hooks and weakened pre/postconditions. Test the behavior expected by actual base-type clients. For example, a ReadOnlyRepository subclass that throws on save violates a base repository contract promising writes; a framework subtype inheriting unused optional hooks may still be supported.

## Remediation
If the two entities share implementation but not subtype meaning, apply **Replace Inheritance with Delegation** and expose only supported capabilities. If there is a genuine shared abstraction but the parent is oversized, **Extract Superclass** for members both types really need and adjust the hierarchy. Narrow capability interfaces can improve callers' static expectations. Verify base-type consumers, serialization and override behavior after restructuring.

Where inheritance is otherwise correct but one member belongs to only a subset of subtypes, **Push Down Field** or **Push Down Method** into those subtypes and adjust constructors and callers. If the subclass is not substitutable for its parent, prefer **Replace Inheritance with Delegation** instead; moving a public method down must not break supported base-type consumers.

A **Template Method** hierarchy is appropriate only if subclasses honor a stable algorithm skeleton and every required hook has meaningful supported semantics. Empty, exception-throwing or contract-breaking hook implementations may indicate **Refused Bequest**; composition with explicit strategies is safer when inheriting the shared workflow is not an honest subtype relationship.

## Exceptions
Abstract framework hooks, explicitly optional capabilities and stable inherited contracts can justify seemingly unused methods. Do not replace inheritance with delegation if it breaks useful substitutability merely to remove method surface.
