# Migration provenance — FE-NG-008

- Original source path: signals/frontend/angular/FE-NG-008.md
- Historical source ID: FE-NG-008
- Source attribution, basis, literature annotations, and original citations below are source assertions, not authenticated reporter identities, verified incidents, or publication approvals.
- Database-managed UUIDs and category indexes must be allocated only by the trusted importer.

## Original source frontmatter (verbatim)

```yaml
id: FE-NG-008
name: 'Angular Direct DOM Sink Receives Untrusted Content'
summary: 'Untrusted HTML, URL or other injection-capable data reaches an imperative DOM API without the sanitization Angular template bindings would provide.'
source: ai
categories: ['frontend', 'code-quality', 'security']
languages: ['javascript', 'typescript']
frameworks: ['angular']
supportingPublications:
    - title: 'Angular — Security: Direct use of the DOM APIs and explicit sanitization calls'
      link: https://angular.dev/best-practices/security#direct-use-of-the-dom-apis-and-explicit-sanitization-calls
reporter: null
```
