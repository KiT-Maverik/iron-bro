# Migration provenance — FE-VU-007

- Original source path: signals/frontend/vue/FE-VU-007.md
- Historical source ID: FE-VU-007
- Source attribution, basis, literature annotations, and original citations below are source assertions, not authenticated reporter identities, verified incidents, or publication approvals.
- Database-managed UUIDs and category indexes must be allocated only by the trusted importer.

## Original source frontmatter (verbatim)

```yaml
id: FE-VU-007
name: 'Vue Async watchEffect Misses Dependencies Read After Await'
summary: 'A `watchEffect` accesses reactive data only after an asynchronous suspension, so changes to that data do not trigger the expected rerun.'
source: ai
categories: ['frontend', 'code-quality']
languages: ['javascript', 'typescript']
frameworks: ['vue']
supportingPublications:
    - title: 'Vue — Watchers: watchEffect'
      link: https://vuejs.org/guide/essentials/watchers#watcheffect
reporter: null
```
