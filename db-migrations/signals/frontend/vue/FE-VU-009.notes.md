# Migration provenance — FE-VU-009

- Original source path: signals/frontend/vue/FE-VU-009.md
- Historical source ID: FE-VU-009
- Source attribution, basis, literature annotations, and original citations below are source assertions, not authenticated reporter identities, verified incidents, or publication approvals.
- Database-managed UUIDs and category indexes must be allocated only by the trusted importer.

## Original source frontmatter (verbatim)

```yaml
id: FE-VU-009
name: 'Vue Deep Reactivity Imposes Unnecessary Large-Data Overhead'
summary: 'A large effectively immutable dataset is deeply proxied and tracked despite no need for nested reactive mutations, and profiling shows excessive overhead.'
source: ai
categories: ['frontend', 'code-quality', 'performance']
languages: ['javascript', 'typescript']
frameworks: ['vue']
supportingPublications:
    - title: 'Vue — Performance: Reduce Reactivity Overhead for Large Immutable Structures'
      link: https://vuejs.org/guide/best-practices/performance#reduce-reactivity-overhead-for-large-immutable-structures
reporter: null
```
