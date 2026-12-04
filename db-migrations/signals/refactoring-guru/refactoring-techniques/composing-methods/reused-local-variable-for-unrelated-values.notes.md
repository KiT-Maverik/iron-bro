# Migration provenance — RG-RT-003

- Original source path: signals/refactoring-guru/refactoring-techniques/composing-methods/reused-local-variable-for-unrelated-values.md
- Historical source ID: RG-RT-003
- Source attribution, basis, literature annotations, and original citations below are source assertions, not authenticated reporter identities, verified incidents, or publication approvals.
- Database-managed UUIDs and category indexes must be allocated only by the trusted importer.

## Original source frontmatter (verbatim)

```yaml
id: RG-RT-003
name: 'Local Variable Reused for Unrelated Values'
summary: 'One local variable changes semantic meaning during a routine.'
source: ai
categories: ['code-quality']
architectureStyles: ['agnostic']
languages: ['agnostic']
frameworks: ['agnostic']
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
    - title: 'Refactoring.Guru — Split Temporary Variable'
      link: https://refactoring.guru/split-temporary-variable
    - title: 'Dan Vanderkam, Effective TypeScript (2nd ed., 2024), Item 19 — Use Different Variables for Different Types'
      link: https://github.com/danvk/effective-typescript/blob/main/samples/ch-inference/one-var-one-type.md
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 10, §10.8, pp. 255–257 — one variable per semantic role; Ch. 24 §24.3 p. 571 — split variables by semantic use'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
reporter: null
```
