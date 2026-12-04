# Migration provenance — FE-NX-004

- Original source path: signals/frontend/nextjs/FE-NX-004.md
- Historical source ID: FE-NX-004
- Source attribution, basis, literature annotations, and original citations below are source assertions, not authenticated reporter identities, verified incidents, or publication approvals.
- Database-managed UUIDs and category indexes must be allocated only by the trusted importer.

## Original source frontmatter (verbatim)

```yaml
id: FE-NX-004
name: 'Next.js Redirect Control Signal Is Swallowed by Catch'
summary: 'A broad catch block intercepts the framework-thrown redirect control signal and prevents the intended navigation.'
source: ai
categories: ['frontend', 'code-quality']
languages: ['javascript', 'typescript']
frameworks: ['nextjs']
supportingPublications:
    - title: 'Next.js — redirect API'
      link: https://nextjs.org/docs/app/api-reference/functions/redirect
    - title: 'Next.js — unstable_rethrow API'
      link: https://nextjs.org/docs/app/api-reference/functions/unstable_rethrow
reporter: null
```
