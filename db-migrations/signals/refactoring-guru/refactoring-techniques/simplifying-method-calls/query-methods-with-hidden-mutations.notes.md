# Migration provenance — RG-RT-018

- Original source path: signals/refactoring-guru/refactoring-techniques/simplifying-method-calls/query-methods-with-hidden-mutations.md
- Historical source ID: RG-RT-018
- Source attribution, basis, literature annotations, and original citations below are source assertions, not authenticated reporter identities, verified incidents, or publication approvals.
- Database-managed UUIDs and category indexes must be allocated only by the trusted importer.

## Original source frontmatter (verbatim)

```yaml
id: RG-RT-018
name: 'Query Methods With Hidden Mutations'
summary: 'An apparently read-only operation also changes domain state in ways its consumers cannot reasonably anticipate.'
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
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 24 §24.3 p. 574 — separate queries from state-changing commands'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
    - title: 'Refactoring.Guru — Separate Query from Modifier'
      link: https://refactoring.guru/separate-query-from-modifier
    - title: 'Clean Code (2nd ed.), Chapter 8 — Function Heuristics: Command Query Separation and acknowledged exceptions, pp. 164–165'
      link: https://www.pearson.com/en-us/subject-catalog/p/clean-code-a-handbook-of-agile-software-craftsmanship-2nd-edition/P200000013239/9780135398579
reporter: null
```
