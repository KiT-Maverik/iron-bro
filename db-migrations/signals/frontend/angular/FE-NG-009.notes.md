# Migration provenance — FE-NG-009

- Original source path: signals/frontend/angular/FE-NG-009.md
- Historical source ID: FE-NG-009
- Source attribution, basis, literature annotations, and original citations below are source assertions, not authenticated reporter identities, verified incidents, or publication approvals.
- Database-managed UUIDs and category indexes must be allocated only by the trusted importer.

## Original source frontmatter (verbatim)

```yaml
id: FE-NG-009
name: 'Zone.js Triggers Change Detection for Non-State Tasks'
summary: 'A zone-based Angular app repeatedly runs change detection for external timers/events that never update relevant application state.'
source: ai
categories: ['frontend', 'code-quality', 'performance']
languages: ['javascript', 'typescript']
frameworks: ['angular']
supportingPublications:
    - title: 'Angular — Resolving zone pollution'
      link: https://angular.dev/best-practices/zone-pollution
    - title: 'Angular — Performance overview'
      link: https://angular.dev/best-practices/performance
reporter: null
```
