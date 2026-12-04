# Migration provenance — FE-RE-001

- Original source path: signals/frontend/react/FE-RE-001.md
- Historical source ID: FE-RE-001
- Source attribution, basis, literature annotations, and original citations below are source assertions, not authenticated reporter identities, verified incidents, or publication approvals.
- Database-managed UUIDs and category indexes must be allocated only by the trusted importer.

## Original source frontmatter (verbatim)

```yaml
id: FE-RE-001
name: 'React Stale Closure Across Reactive Updates'
summary: 'A React callback or Effect continues reading values captured from an outdated render, causing behavior to diverge from current props or state.'
source: ai
categories: ['frontend', 'code-quality']
languages: ['javascript', 'typescript']
frameworks: ['react']
supportingPublications:
    - title: 'React — Removing Effect Dependencies'
      link: https://react.dev/learn/removing-effect-dependencies
    - title: 'React — Separating Events from Effects'
      link: https://react.dev/learn/separating-events-from-effects
    - title: 'TkDodo — Hooks, Dependencies and Stale Closures'
      link: https://tkdodo.eu/blog/hooks-dependencies-and-stale-closures
reporter: null
```
