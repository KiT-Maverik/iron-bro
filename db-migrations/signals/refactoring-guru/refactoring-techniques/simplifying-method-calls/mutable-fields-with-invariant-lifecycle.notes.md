# Migration provenance — RG-RT-019

- Original source path: signals/refactoring-guru/refactoring-techniques/simplifying-method-calls/mutable-fields-with-invariant-lifecycle.md
- Historical source ID: RG-RT-019
- Source attribution, basis, literature annotations, and original citations below are source assertions, not authenticated reporter identities, verified incidents, or publication approvals.
- Database-managed UUIDs and category indexes must be allocated only by the trusted importer.

## Original source frontmatter (verbatim)

```yaml
id: RG-RT-019
name: 'Mutable Fields With Invariant Lifecycles'
summary: 'An object exposes reassignment of values that its domain contract requires to stay fixed after initialization.'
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
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 24 §24.3 p. 576 — remove setters for creation-time invariants'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
    - title: 'Refactoring.Guru — Remove Setting Method'
      link: https://refactoring.guru/remove-setting-method
reporter: null
```
