# Migration provenance — RG-CS-020

- Original source path: signals/refactoring-guru/code-smells/couplers/inappropriate-intimacy.md
- Historical source ID: RG-CS-020
- Source attribution, basis, literature annotations, and original citations below are source assertions, not authenticated reporter identities, verified incidents, or publication approvals.
- Database-managed UUIDs and category indexes must be allocated only by the trusted importer.

## Original source frontmatter (verbatim)

```yaml
id: RG-CS-020
name: 'Inappropriate Intimacy'
summary: "Two classes or modules depend on each other's internals instead of a deliberate and stable contract."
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
    - title: 'Refactoring.Guru — Inappropriate Intimacy'
      link: https://refactoring.guru/smells/inappropriate-intimacy
    - title: 'Refactoring.Guru — Move Field'
      link: https://refactoring.guru/move-field
    - title: 'Refactoring.Guru — Replace Inheritance with Delegation'
      link: https://refactoring.guru/replace-inheritance-with-delegation
    - title: 'Refactoring.Guru — Replace Delegation with Inheritance'
      link: https://refactoring.guru/replace-delegation-with-inheritance
    - title: 'John K. Ousterhout, A Philosophy of Software Design (1st ed., 2018), Chapter 19, Section 19.1 — implementation inheritance and internal coupling'
      link: https://web.stanford.edu/~ouster/cgi-bin/book.php
    - title: 'Refactoring.Guru — Mediator'
      link: https://refactoring.guru/design-patterns/mediator
    - title: 'Refactoring.Guru — Facade'
      link: https://refactoring.guru/design-patterns/facade
    - title: 'Refactoring.Guru — Iterator'
      link: https://refactoring.guru/design-patterns/iterator
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 24 §24.2 p. 567 — excessive cross-class knowledge'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
reporter: null
```
