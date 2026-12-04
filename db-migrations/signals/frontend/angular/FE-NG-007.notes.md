# Migration provenance — FE-NG-007

- Original source path: signals/frontend/angular/FE-NG-007.md
- Historical source ID: FE-NG-007
- Source attribution, basis, literature annotations, and original citations below are source assertions, not authenticated reporter identities, verified incidents, or publication approvals.
- Database-managed UUIDs and category indexes must be allocated only by the trusted importer.

## Original source frontmatter (verbatim)

```yaml
id: FE-NG-007
name: 'Angular Effect Leaves Work Running After Invalidation'
summary: 'An Angular effect starts a timer, request or other long-running task without cancelling it when the effect reruns or is destroyed.'
source: ai
categories: ['frontend', 'code-quality']
languages: ['javascript', 'typescript']
frameworks: ['angular']
supportingPublications:
    - title: 'Angular — Effects: Cleanup functions and Destroying effects'
      link: https://angular.dev/guide/signals/effect
reporter: null
```
