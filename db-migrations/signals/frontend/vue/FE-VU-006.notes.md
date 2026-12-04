# Migration provenance — FE-VU-006

- Original source path: signals/frontend/vue/FE-VU-006.md
- Historical source ID: FE-VU-006
- Source attribution, basis, literature annotations, and original citations below are source assertions, not authenticated reporter identities, verified incidents, or publication approvals.
- Database-managed UUIDs and category indexes must be allocated only by the trusted importer.

## Original source frontmatter (verbatim)

```yaml
id: FE-VU-006
name: 'Vue Asynchronously Created Watcher Outlives Its Component'
summary: 'A Vue watcher created inside an asynchronous callback is not automatically associated with its component and continues observing after unmount.'
source: ai
categories: ['frontend', 'code-quality']
languages: ['javascript', 'typescript']
frameworks: ['vue']
supportingPublications:
    - title: 'Vue — Watchers: Stopping a Watcher'
      link: https://vuejs.org/guide/essentials/watchers#stopping-a-watcher
reporter: null
```
