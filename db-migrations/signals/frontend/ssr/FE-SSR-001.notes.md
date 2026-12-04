# Migration provenance — FE-SSR-001

- Original source path: signals/frontend/ssr/FE-SSR-001.md
- Historical source ID: FE-SSR-001
- Source attribution, basis, literature annotations, and original citations below are source assertions, not authenticated reporter identities, verified incidents, or publication approvals.
- Database-managed UUIDs and category indexes must be allocated only by the trusted importer.

## Original source frontmatter (verbatim)

```yaml
id: FE-SSR-001
name: 'Server and Initial Client Trees Diverge During Hydration'
summary: 'Server-rendered markup differs from the initial client tree, causing hydration mismatch or client rerendering.'
source: ai
categories: ['frontend', 'code-quality']
languages: ['javascript', 'typescript']
frameworks: ['react', 'nextjs', 'angular', 'vue']
supportingPublications:
    - title: 'Next.js — Text content does not match server-rendered HTML'
      link: https://nextjs.org/docs/messages/react-hydration-error
    - title: 'Angular — Hydration'
      link: https://angular.dev/guide/hydration
    - title: 'Vue — Server-Side Rendering: Hydration Mismatch'
      link: https://vuejs.org/guide/scaling-up/ssr
reporter: null
```
