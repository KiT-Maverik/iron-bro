# Migration provenance — FE-RE-003

- Original source path: signals/frontend/react/FE-RE-003.md
- Historical source ID: FE-RE-003
- Source attribution, basis, literature annotations, and original citations below are source assertions, not authenticated reporter identities, verified incidents, or publication approvals.
- Database-managed UUIDs and category indexes must be allocated only by the trusted importer.

## Original source frontmatter (verbatim)

```yaml
id: FE-RE-003
name: 'React Async Effect Allows Stale Result To Win'
summary: 'An outdated asynchronous Effect writes results after its inputs have changed, replacing newer state with an obsolete response.'
source: ai
categories: ['frontend', 'code-quality']
languages: ['javascript', 'typescript']
frameworks: ['react']
supportingPublications:
    - title: 'React — Synchronizing with Effects'
      link: https://react.dev/learn/synchronizing-with-effects
    - title: 'React — You Might Not Need an Effect'
      link: https://react.dev/learn/you-might-not-need-an-effect
reporter: null
```
