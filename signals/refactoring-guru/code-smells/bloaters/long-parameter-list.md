---
id: RG-CS-004
name: 'Long Parameter List'
summary: "A callable requires callers to coordinate a confusing set of arguments or reconstruct another object's data."
source: ai
categories: ['code-quality', 'api']
architectureStyles: ['agnostic']
languages: ['agnostic']
frameworks: ['agnostic']
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
    - title: 'Dan Bergh Johnsson et al., Secure by Design (2019), Ch. 12 §12.2, pp. 297–303 — ambiguous same-typed arguments'
      link: 'https://www.manning.com/books/secure-by-design'
    - title: 'Refactoring.Guru — Long Parameter List'
      link: https://refactoring.guru/smells/long-parameter-list
    - title: 'Refactoring.Guru — Introduce Parameter Object'
      link: https://refactoring.guru/introduce-parameter-object
    - title: 'Refactoring.Guru — Preserve Whole Object'
      link: https://refactoring.guru/preserve-whole-object
    - title: 'Refactoring.Guru — Replace Parameter with Explicit Methods'
      link: https://refactoring.guru/replace-parameter-with-explicit-methods
    - title: 'Refactoring.Guru — Replace Parameter with Method Call'
      link: https://refactoring.guru/replace-parameter-with-method-call
    - title: 'Clean Code (2nd ed.), Chapter 7 — Clean Functions: Insulated function boundaries, pp. 148–151'
      link: https://www.pearson.com/en-us/subject-catalog/p/clean-code-a-handbook-of-agile-software-craftsmanship-2nd-edition/P200000013239/9780135398579
    - title: 'Clean Code (2nd ed.), Chapter 8 — Function Heuristics: Function Arguments and Flag Arguments, pp. 159–163'
      link: https://www.pearson.com/en-us/subject-catalog/p/clean-code-a-handbook-of-agile-software-craftsmanship-2nd-edition/P200000013239/9780135398579
    - title: 'Steven van Deursen and Mark Seemann, Dependency Injection: Principles, Practices, and Patterns (Manning, 2019), Ch. 6 §6.1.1 — Recognizing Constructor Over-injection, pp. 164–167'
      link: https://www.manning.com/books/dependency-injection-principles-practices-patterns
    - title: 'Dan Vanderkam, Effective TypeScript (2nd ed., 2024), Item 38 — Avoid Repeated Parameters of the Same Type'
      link: https://github.com/danvk/effective-typescript/blob/main/samples/ch-design/same-type-params.md
    - title: 'Refactoring.Guru — Builder'
      link: https://refactoring.guru/design-patterns/builder
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 7, §7.5, pp. 174–180 — parameter abstraction and coordination; Ch. 13, §13.1, pp. 322–323 — meaningful structured parameter groups; Ch. 24 §24.2 pp. 566, 568–569 — long signatures and manual call preparation'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
reporter: null
---

# Long Parameter List

## Problem

The signature grows when algorithms are combined behind mode flags or object creation is moved to callers to reduce coupling. The smell appears when argument relationships and provenance become unclear: a shipping function taking street, city, postal code, country, service, priority and mode requires callers to assemble valid combinations repeatedly. Parameter count alone is not proof.

## Consequences

Callers may swap same-typed arguments, pass inconsistent configurations or omit a signature change. Preparation and validation are duplicated, and booleans may mask distinct operations.

## Detection

**Constructor-specific qualification (van Deursen & Seemann, Ch. 6):** A growing constructor list of unrelated volatile services can expose an SRP/cohesion problem, whereas a public function with many ordinary value inputs can have different underlying causes. The book's preference for a four-dependency threshold is explicitly a **personal heuristic**, not a valid automatic rejection cutoff. Correlate the required dependencies with methods and change drivers before recommending a service facade or responsibility split; don't solve it by simply hiding required services in mutable properties or an unstructured container. If the class has demonstrably unrelated responsibilities, use RG-CS-002 or AR-005 as the primary cause rather than counting the same issue twice.

Chapter 8 of the second edition explicitly calls the author's preference for at most three declared arguments **arbitrary**, and recognizes coherent ordered coordinate tuples, named/keyword arguments and documented mode setters as legitimate exceptions. Examine whether call sites actually swap same-typed values, reconstruct a domain object or require mentally decoding a boolean mode, not whether the signature exceeds a numeric limit.
Examine several real call sites, not only the signature. Identify repeated argument groups, values extracted from one object, redundant derivatives and flags selecting mutually exclusive behavior. Verify an actual source of confusion or coupling. A mathematical function with several independent inputs or a fixed foreign interface may be clearer as explicit parameters.

## Remediation

**Replace Parameter with Method Call** when a value can be safely derived from an existing collaborator; use **Preserve Whole Object** for several values already owned by one stable object, provided this does not import unwanted dependency. **Introduce Parameter Object** for a cross-source coherent group; separate functions when flags represent separate algorithms. Check order, defaults, overloads, validation and compatibility with focused tests.

When a selector or mode argument actually chooses unrelated operations, **Replace Parameter with Explicit Methods**: expose descriptive operations with minimal parameters, rather than hiding distinct contracts behind one boolean or enum. For a derived argument, compute it inside the callee only when the callee legitimately owns the required context; otherwise explicit injection preserves a useful dependency boundary.

A **Builder** may make construction readable when options are numerous, order-sensitive or subject to conditional invariants; it does not automatically fix an incoherent group of required arguments. A small constructor, typed options object or dedicated factory may be clearer. Validate mandatory fields before producing a usable instance, rather than moving inconsistent combinations into a fluent API.

## Exceptions

Keep explicit parameters for pure operations or to preserve a useful narrow dependency surface. A giant options object can conceal rather than solve a poorly designed contract.
