# Migration provenance — RG-RT-012

- Original source path: signals/refactoring-guru/refactoring-techniques/simplifying-conditional-expressions/redundant-control-flags.md
- Historical source ID: RG-RT-012
- Source attribution, basis, literature annotations, and original citations below are source assertions, not authenticated reporter identities, verified incidents, or publication approvals.
- Database-managed UUIDs and category indexes must be allocated only by the trusted importer.

## Original source frontmatter (verbatim)

```yaml
id: RG-RT-012
name: 'Redundant Control Flags'
summary: 'A mutable boolean only mirrors the fact that control flow should terminate or transition.'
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
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 16 §16.2 pp. 379–380 — direct loop exits instead of redundant boolean flags; Ch. 24 §24.3 p. 573 — direct exits instead of redundant loop flags'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
    - title: 'Refactoring.Guru — Remove Control Flag'
      link: https://refactoring.guru/remove-control-flag
reporter: null
```
