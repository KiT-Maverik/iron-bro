---
id: RG-CS-017
name: 'Lazy Class'
summary: 'A class or subclass persists without enough useful behavior or boundary value to justify its maintenance cost.'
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
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 24 §24.2 p. 567 — low-value classes with no useful responsibility'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
    - title: 'Refactoring.Guru — Lazy Class'
      link: https://refactoring.guru/smells/lazy-class
    - title: 'Refactoring.Guru — Inline Class'
      link: https://refactoring.guru/inline-class
    - title: 'Refactoring.Guru — Replace Subclass with Fields'
      link: https://refactoring.guru/replace-subclass-with-fields
    - title: 'Refactoring.Guru — Collapse Hierarchy'
      link: https://refactoring.guru/collapse-hierarchy
    - title: 'John K. Ousterhout, A Philosophy of Software Design (1st ed., 2018), Chapter 4, Sections 4.5–4.6 — shallow modules and classitis'
      link: https://web.stanford.edu/~ouster/cgi-bin/book.php
    - title: 'William J. Brown et al., AntiPatterns (1998), Ch. 5 — Poltergeists (source PDF pp. 57–60)'
      link: https://www.wiley-vch.de/en/areas-interest/computing-computer-sciences/computer-science-17cs/object-technologies-17cs6/antipatterns-978-0-471-19713-3
reporter: null
---

# Lazy Class

## Problem

A class created for anticipated functionality can remain almost empty, or refactoring can move away its meaningful responsibilities while leaving a shell. Maintaining that class adds navigation and lifecycle decisions without an independent capability. Size is only a clue: a tiny class may encode a crucial boundary.

## Consequences

Callers navigate more types and forwarding calls for no behavioral benefit; refactors must adjust artificial indirection, and the original responsibility becomes difficult to locate.

## Detection

Inspect constructors, methods, consumers and historical intent. Determine whether the class actually owns behavior, enforces an invariant, provides substitution, isolates a dependency or serves a stable contract. A subclass that only renames its parent without distinct behavior is a stronger candidate than a small security or IO adapter. Distinguish **Middle Man** when the principal issue is pass-through delegation and **AR-009** when the unnecessary abstraction was introduced speculatively; report the concrete root cause once.

**Concrete review example:** A wrapper class adds no validation, state, interface isolation, versioning or independent lifecycle, forwards every call to the same already-exported helper, and requires callers and tests to select an extra constructor solely to reach that helper. Trace the effective use graph and show an unnecessary dependency, repeated pass-through maintenance, or code-navigation obstacle that would disappear after inlining. A class with one line can still own a security boundary, lazy resource, DI seam or stable plugin contract; no line-count or method-count threshold makes it a finding. If the defect is _only_ pass-through delegation, use RG-CS-023 (Middle Man); if it is premature speculation with no consumers, prefer AR-009. Do not duplicate reports for the same abstraction.

## Remediation

Apply **Inline Class** to move a negligible responsibility back into its meaningful owner. **Collapse Hierarchy** when a subclass or superclass adds no valuable variation. Update references and regression-test polymorphic consumers, dependency injection and public compatibility. Do not move behavior into an already oversized class merely to eliminate a small type.

Use **Collapse Hierarchy** when subclass and superclass have converged in behavior and contracts, not merely because one type has few lines. Preserve callers using runtime type checks, dependency-injection bindings or serialized discriminators; consider whether an intentional API boundary justifies the remaining layer.

## Exceptions

A deliberately thin API boundary, marker abstraction, transport adapter or stable plugin interface can earn its place without many methods. Credible scheduled extension work can also justify keeping a small scaffold.
