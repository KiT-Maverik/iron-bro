# Migration provenance — FE-VU-004

- Original source path: signals/frontend/vue/FE-VU-004.md
- Historical source ID: FE-VU-004
- Source attribution, basis, literature annotations, and original citations below are source assertions, not authenticated reporter identities, verified incidents, or publication approvals.
- Database-managed UUIDs and category indexes must be allocated only by the trusted importer.

## Original source frontmatter (verbatim)

```yaml
id: FE-VU-004
name: 'Vue Deep Watch Traverses Large State Without Need'
summary: 'A deep watcher observes a large reactive graph even though only a small subset of changes is relevant.'
source: ai
categories: ['frontend', 'code-quality', 'performance']
languages: ['javascript', 'typescript']
frameworks: ['vue']
supportingPublications:
    - title: 'Vue — Watchers: Deep Watchers'
      link: https://vuejs.org/guide/essentials/watchers
reporter: null
```
