# Migration provenance — FE-NG-006

- Original source path: signals/frontend/angular/FE-NG-006.md
- Historical source ID: FE-NG-006
- Source attribution, basis, literature annotations, and original citations below are source assertions, not authenticated reporter identities, verified incidents, or publication approvals.
- Database-managed UUIDs and category indexes must be allocated only by the trusted importer.

## Original source frontmatter (verbatim)

```yaml
id: FE-NG-006
name: 'Angular RxJS Teardown Fails Across Higher-Order Operators'
summary: "A stream's destroy notifier completes only its outer observable while a higher-order operator retains a live inner subscription."
source: ai
categories: ['frontend', 'code-quality']
languages: ['javascript', 'typescript']
frameworks: ['angular']
supportingPublications:
    - title: 'Decoded Frontend — Tackling Angular Subscriptions with RxJS (Michał Grzegorczyk)'
      link: https://decodedfrontend.io/tackling-angular-subscriptions-with-rxjs/
    - title: 'Angular — Unsubscribing with takeUntilDestroyed'
      link: https://angular.dev/ecosystem/rxjs-interop/take-until-destroyed
reporter: null
```
