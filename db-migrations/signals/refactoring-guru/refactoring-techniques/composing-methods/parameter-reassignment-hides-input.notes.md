# Migration provenance — RG-RT-004

- Original source path: signals/refactoring-guru/refactoring-techniques/composing-methods/parameter-reassignment-hides-input.md
- Historical source ID: RG-RT-004
- Source attribution, basis, literature annotations, and original citations below are source assertions, not authenticated reporter identities, verified incidents, or publication approvals.
- Database-managed UUIDs and category indexes must be allocated only by the trusted importer.

## Original source frontmatter (verbatim)

```yaml
id: RG-RT-004
name: 'Parameter Reassignment Hides Original Input'
summary: 'Rebinding a parameter obscures the caller-supplied value and the meaning of subsequent calculations.'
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
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 7, §7.5, pp. 175–179 — input-parameter discipline; Ch. 24 §24.3 p. 571 — keep inputs separate from local working variables'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
    - title: 'Refactoring.Guru — Remove Assignments to Parameters'
      link: https://refactoring.guru/remove-assignments-to-parameters
reporter: null
```
