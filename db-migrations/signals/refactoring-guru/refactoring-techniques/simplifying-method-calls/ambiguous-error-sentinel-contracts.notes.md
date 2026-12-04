# Migration provenance — RG-RT-021

- Original source path: signals/refactoring-guru/refactoring-techniques/simplifying-method-calls/ambiguous-error-sentinel-contracts.md
- Historical source ID: RG-RT-021
- Source attribution, basis, literature annotations, and original citations below are source assertions, not authenticated reporter identities, verified incidents, or publication approvals.
- Database-managed UUIDs and category indexes must be allocated only by the trusted importer.

## Original source frontmatter (verbatim)

```yaml
id: RG-RT-021
name: 'Ambiguous Error Sentinel Contracts'
summary: 'Failure is encoded as a magic return value that callers can mistake for legitimate successful data.'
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
    - title: 'Refactoring.Guru — Replace Error Code with Exception'
      link: https://refactoring.guru/replace-error-code-with-exception
    - title: 'Dan Vanderkam, Effective TypeScript (2nd ed., 2024), Item 36 — Use a Distinct Type for Special Values'
      link: https://github.com/danvk/effective-typescript/blob/main/samples/ch-design/in-domain-null.md
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 10, §10.8, pp. 256–257 — avoid values with hidden error meanings'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
reporter: null
```
