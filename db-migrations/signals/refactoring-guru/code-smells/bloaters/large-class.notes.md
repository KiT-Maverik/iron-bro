# Migration provenance — RG-CS-002

- Original source path: signals/refactoring-guru/code-smells/bloaters/large-class.md
- Historical source ID: RG-CS-002
- Source attribution, basis, literature annotations, and original citations below are source assertions, not authenticated reporter identities, verified incidents, or publication approvals.
- Database-managed UUIDs and category indexes must be allocated only by the trusted importer.

## Original source frontmatter (verbatim)

```yaml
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
```
