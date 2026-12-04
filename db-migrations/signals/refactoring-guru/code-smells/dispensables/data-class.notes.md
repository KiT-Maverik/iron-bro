# Migration provenance — RG-CS-015

- Original source path: signals/refactoring-guru/code-smells/dispensables/data-class.md
- Historical source ID: RG-CS-015
- Source attribution, basis, literature annotations, and original citations below are source assertions, not authenticated reporter identities, verified incidents, or publication approvals.
- Database-managed UUIDs and category indexes must be allocated only by the trusted importer.

## Original source frontmatter (verbatim)

```yaml
id: RG-CS-015
name: 'Data Class'
summary: 'An object exposes mostly data access while operations on its state live in external clients.'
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
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 6, §6.4, p. 155 — data-only class design caveat'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
    - title: 'Refactoring.Guru — Data Class'
      link: https://refactoring.guru/smells/data-class
    - title: 'Refactoring.Guru — Self Encapsulate Field'
      link: https://refactoring.guru/self-encapsulate-field
    - title: 'Refactoring.Guru — Encapsulate Field'
      link: https://refactoring.guru/encapsulate-field
    - title: 'Refactoring.Guru — Encapsulate Collection'
      link: https://refactoring.guru/encapsulate-collection
    - title: 'Clean Code (2nd ed.), Chapter 12 — Objects and Data Structures: Data Abstraction; Data Transfer Objects, pp. 251–259'
      link: https://www.pearson.com/en-us/subject-catalog/p/clean-code-a-handbook-of-agile-software-craftsmanship-2nd-edition/P200000013239/9780135398579
reporter: null
```
