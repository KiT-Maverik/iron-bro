# Migration provenance — RG-RT-016

- Original source path: signals/refactoring-guru/refactoring-techniques/simplifying-method-calls/hidden-call-time-dependencies.md
- Historical source ID: RG-RT-016
- Source attribution, basis, literature annotations, and original citations below are source assertions, not authenticated reporter identities, verified incidents, or publication approvals.
- Database-managed UUIDs and category indexes must be allocated only by the trusted importer.

## Original source frontmatter (verbatim)

```yaml
id: RG-RT-016
name: 'Hidden Call-Time Dependencies'
summary: 'A method silently relies on call-specific inputs from ambient state instead of an explicit contract.'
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
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 13, §13.3, pp. 335–338 — global-state side effects, argument aliasing and reentrancy; Ch. 24 §24.2 p. 568 — global data conceal call dependencies'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
    - title: 'Refactoring.Guru — Add Parameter'
      link: https://refactoring.guru/add-parameter
reporter: null
```
