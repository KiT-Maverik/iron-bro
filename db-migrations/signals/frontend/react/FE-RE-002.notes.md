# Migration provenance — FE-RE-002

- Original source path: signals/frontend/react/FE-RE-002.md
- Historical source ID: FE-RE-002
- Source attribution, basis, literature annotations, and original citations below are source assertions, not authenticated reporter identities, verified incidents, or publication approvals.
- Database-managed UUIDs and category indexes must be allocated only by the trusted importer.

## Original source frontmatter (verbatim)

```yaml
id: FE-RE-002
name: 'React Effect With Missing Resource Cleanup'
summary: 'An Effect creates a persistent resource but does not reliably release it when the Effect re-synchronizes or its component unmounts.'
source: ai
categories: ['frontend', 'code-quality']
languages: ['javascript', 'typescript']
frameworks: ['react']
supportingPublications:
    - title: 'React — Synchronizing with Effects'
      link: https://react.dev/learn/synchronizing-with-effects
    - title: 'React — Lifecycle of Reactive Effects'
      link: https://react.dev/learn/lifecycle-of-reactive-effects
reporter: null
```
