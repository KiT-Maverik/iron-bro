# Migration provenance — FE-RE-005

- Original source path: signals/frontend/react/FE-RE-005.md
- Historical source ID: FE-RE-005
- Source attribution, basis, literature annotations, and original citations below are source assertions, not authenticated reporter identities, verified incidents, or publication approvals.
- Database-managed UUIDs and category indexes must be allocated only by the trusted importer.

## Original source frontmatter (verbatim)

```yaml
id: FE-RE-005
name: 'React Effect Resubscribes Due to Unstable Dependencies'
summary: 'An Effect repeatedly tears down or repeats external synchronization because object or function dependencies change identity on otherwise unrelated renders.'
source: ai
categories: ['frontend', 'code-quality']
languages: ['javascript', 'typescript']
frameworks: ['react']
supportingPublications:
    - title: 'React — Removing Effect Dependencies'
      link: https://react.dev/learn/removing-effect-dependencies
    - title: 'React — Synchronizing with Effects'
      link: https://react.dev/learn/synchronizing-with-effects
reporter: null
```
