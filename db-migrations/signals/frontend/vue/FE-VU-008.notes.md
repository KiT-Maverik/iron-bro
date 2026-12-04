# Migration provenance — FE-VU-008

- Original source path: signals/frontend/vue/FE-VU-008.md
- Historical source ID: FE-VU-008
- Source attribution, basis, literature annotations, and original citations below are source assertions, not authenticated reporter identities, verified incidents, or publication approvals.
- Database-managed UUIDs and category indexes must be allocated only by the trusted importer.

## Original source frontmatter (verbatim)

```yaml
id: FE-VU-008
name: 'Vue v-for Fails To Preserve Stateful Item Identity'
summary: 'A dynamic Vue list lacks a usable stable key for stateful rows, causing DOM/component state to follow positions rather than logical records.'
source: ai
categories: ['frontend', 'code-quality']
languages: ['javascript', 'typescript']
frameworks: ['vue']
supportingPublications:
    - title: 'Vue — Essential Style Guide: Use keyed v-for'
      link: https://vuejs.org/style-guide/rules-essential.html#use-keyed-v-for
    - title: 'Vue — List Rendering: Maintaining State with key'
      link: https://vuejs.org/guide/essentials/list#maintaining-state-with-key
reporter: null
```
