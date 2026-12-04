# Migration provenance — RG-CS-003

- Original source path: signals/refactoring-guru/code-smells/bloaters/primitive-obsession.md
- Historical source ID: RG-CS-003
- Source attribution, basis, literature annotations, and original citations below are source assertions, not authenticated reporter identities, verified incidents, or publication approvals.
- Database-managed UUIDs and category indexes must be allocated only by the trusted importer.

## Original source frontmatter (verbatim)

```yaml
id: RG-CS-003
name: 'Primitive Obsession'
summary: 'Primitive values, type codes or string-keyed structures stand in for domain concepts whose rules should be explicit.'
source: ai
categories: ['types', 'code-quality']
architectureStyles: ['agnostic']
languages: ['agnostic']
frameworks: ['agnostic']
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
    - title: 'Dan Bergh Johnsson et al., Secure by Design (2019), Ch. 5 §§5.1–5.3; Ch. 12 §§12.1, 12.6–12.8 — domain values with missing semantic constraints'
      link: 'https://www.manning.com/books/secure-by-design'
    - title: 'Refactoring.Guru — Primitive Obsession'
      link: https://refactoring.guru/smells/primitive-obsession
    - title: 'Refactoring.Guru — Replace Data Value with Object'
      link: https://refactoring.guru/replace-data-value-with-object
    - title: 'Refactoring.Guru — Replace Type Code with Class'
      link: https://refactoring.guru/replace-type-code-with-class
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 24 §24.2 p. 567 — primitive domain values lacking distinct type'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
reporter: null
```
