# Migration provenance — FE-NG-002

- Original source path: signals/frontend/angular/FE-NG-002.md
- Historical source ID: FE-NG-002
- Source attribution, basis, literature annotations, and original citations below are source assertions, not authenticated reporter identities, verified incidents, or publication approvals.
- Database-managed UUIDs and category indexes must be allocated only by the trusted importer.

## Original source frontmatter (verbatim)

```yaml
id: FE-NG-002
name: 'Angular Subscription Outlives Its Intended Owner'
summary: 'A long-lived RxJS subscription persists after its Angular component, directive or service scope should stop observing it.'
source: ai
categories: ['frontend', 'code-quality']
languages: ['javascript', 'typescript']
frameworks: ['angular']
supportingPublications:
    - title: 'Angular — Unsubscribing with takeUntilDestroyed'
      link: https://angular.dev/ecosystem/rxjs-interop/take-until-destroyed
reporter: null
```
