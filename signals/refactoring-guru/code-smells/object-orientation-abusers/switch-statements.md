---
id: RG-CS-008
name: 'Switch Statements'
summary: 'Conditional dispatch embeds variant-specific behavior that is complex or repeatedly scattered.'
source: ai
categories: ['code-quality', 'architecture']
architectureStyles: ['agnostic']
languages: ['agnostic']
frameworks: ['agnostic']
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
    - title: 'Refactoring.Guru — Switch Statements'
      link: https://refactoring.guru/smells/switch-statements
    - title: 'Refactoring.Guru — Replace Type Code with Subclasses'
      link: https://refactoring.guru/replace-type-code-with-subclasses
    - title: 'Refactoring.Guru — Replace Type Code with State/Strategy'
      link: https://refactoring.guru/replace-type-code-with-state-strategy
    - title: 'Refactoring.Guru — Replace Conditional with Polymorphism'
      link: https://refactoring.guru/replace-conditional-with-polymorphism
    - title: 'Refactoring.Guru — Replace Parameter with Explicit Methods'
      link: https://refactoring.guru/replace-parameter-with-explicit-methods
    - title: 'Clean Code (2nd ed.), Chapter 7 — Clean Functions: Switch Statements, pp. 142–144'
      link: https://www.pearson.com/en-us/subject-catalog/p/clean-code-a-handbook-of-agile-software-craftsmanship-2nd-edition/P200000013239/9780135398579
    - title: 'Clean Code (2nd ed.), Chapter 10 — One Thing: RentalType variants and repeated dispatch, pp. 229–235'
      link: https://www.pearson.com/en-us/subject-catalog/p/clean-code-a-handbook-of-agile-software-craftsmanship-2nd-edition/P200000013239/9780135398579
    - title: 'Clean Code (2nd ed.), Chapter 12 — Objects and Data Structures: Switch Statements and the OO/Procedural Trade-off, pp. 260–266'
      link: https://www.pearson.com/en-us/subject-catalog/p/clean-code-a-handbook-of-agile-software-craftsmanship-2nd-edition/P200000013239/9780135398579
    - title: 'Clean Code (2nd ed.), Chapter 13 — Clean Classes: policy-specific LateStrategy extraction, pp. 277–285'
      link: https://www.pearson.com/en-us/subject-catalog/p/clean-code-a-handbook-of-agile-software-craftsmanship-2nd-edition/P200000013239/9780135398579
    - title: 'Refactoring.Guru — State'
      link: https://refactoring.guru/design-patterns/state
    - title: 'Refactoring.Guru — Strategy'
      link: https://refactoring.guru/design-patterns/strategy
    - title: 'Refactoring.Guru — Visitor'
      link: https://refactoring.guru/design-patterns/visitor
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 15, §§15.1–15.2, pp. 358–363 — conditional chains, case dispatch and validity; Ch. 18 §§18.1–18.2 pp. 411–422 — data-driven dispatch instead of multiplying case policies; Ch. 24 §24.2 p. 566 — parallel type-dispatch changes'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
reporter: null
---

# Switch Statements

## Problem

A complex switch or if/else cascade decides behavior by type code, object kind or runtime state. The same discriminator may be examined at multiple locations, forcing every new variant to change several decisions, but a **single overly complex conditional** can also be the smell. Syntax alone is not the issue: the question is whether variation-specific policy lacks a coherent home.

## Consequences

Adding a new variant can miss one branch, duplicate default behavior or produce inconsistent state transitions. Large conditionals obscure which cases share logic and which invariants apply to each variant.

## Detection

The second edition's Video Store example shows two separate switches using the same movie/rental type to calculate charges and points; additional feature-specific switches would multiply the extension sites. It first moves variant ownership to the `Rental` and then encapsulates supported variation behind `RentalType` implementations. The author permits a dispatching switch inside a concrete factory/composition module; a single closed, exhaustive type match with stable variants needs no mandatory subclassing.
Find the discriminator and list all its branches and callers. Evaluate cognitive complexity, nested conditions, duplicated policies, exhaustiveness and change history. Confirm a meaningful variant model or a simpler cohesive dispatch location. A single exhaustive match on a closed discriminated union may be safer than polymorphism; a factory choosing one constructor is also normal. Where a raw type code is the underlying issue, coordinate with Primitive Obsession instead of duplicating one finding.

## Remediation

First **Extract Method**, then **Move Method** if dispatch belongs nearer its data. For genuinely variant-dependent behavior use **Replace Type Code with Subclasses**, **Replace Type Code with State/Strategy** and **Replace Conditional with Polymorphism** as appropriate; a strategy table or exhaustive pattern match can be a lighter alternative. For a small conditional routing to one method with varied parameters, **Replace Parameter with Explicit Methods** may be simpler. Consider **Introduce Null Object** only when null represents coherent alternative behavior. Test every branch, default and state transition before and after.

For a public method whose flag selects substantially distinct operations, **Replace Parameter with Explicit Methods** can remove dispatch and give callers intent-revealing names. Choose this over subclassing when only a small, stable set of operations is involved; verify both paths remain reachable and consumers can migrate without breaking compatibility.

**Pattern alternatives:** Consider **State** when transitions and state-dependent behavior change together, **Strategy** when a caller chooses among interchangeable algorithms, and **Visitor** when many stable element types need separately evolving operations. Choose the lightest honest representation; a closed exhaustive union match or table-driven dispatch is often simpler. A missing named pattern is never itself evidence of the smell.

## Exceptions

Chapter 12 supplies the strongest counterexample to unconditional polymorphism: when business changes mainly add **new operations** over a stable set of record types, procedural/exhaustive switches can be easier to extend than editing each subtype. Conversely, when adding a new type forces many scattered switches to change, per-type behavior may localize updates. Chapter 13's library fines use a Strategy for independently changing fee policies, but even the shown enum needs a new case for a new material category. Always establish the real change axis and supported extension contract before recommending a pattern.
Simple switches, exhaustive unions, parsers and factories often express intent better than a hierarchy. Do not introduce one class per branch without clear behavioral variation or real extension pressure.
