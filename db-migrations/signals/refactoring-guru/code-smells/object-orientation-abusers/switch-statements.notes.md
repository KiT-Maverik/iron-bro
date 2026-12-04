# Migration provenance — RG-CS-008

- Original source path: signals/refactoring-guru/code-smells/object-orientation-abusers/switch-statements.md
- Historical source ID: RG-CS-008
- Source attribution, basis, literature annotations, and original citations below are source assertions, not authenticated reporter identities, verified incidents, or publication approvals.
- Database-managed UUIDs and category indexes must be allocated only by the trusted importer.

## Original source frontmatter (verbatim)

```yaml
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
```
