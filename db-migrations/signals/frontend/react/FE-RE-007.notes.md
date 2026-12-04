# Migration provenance — FE-RE-007

- Original source path: signals/frontend/react/FE-RE-007.md
- Historical source ID: FE-RE-007
- Source attribution, basis, literature annotations, and original citations below are source assertions, not authenticated reporter identities, verified incidents, or publication approvals.
- Database-managed UUIDs and category indexes must be allocated only by the trusted importer.

## Original source frontmatter (verbatim)

```yaml
id: FE-RE-007
name: 'React Rendering Performs Observable Side Effects'
summary: 'Rendering a React component mutates external state or performs a non-idempotent operation, which can execute repeatedly or be discarded.'
source: ai
categories: ['frontend', 'code-quality']
languages: ['javascript', 'typescript']
frameworks: ['react']
supportingPublications:
    - title: 'React — Components and Hooks Must Be Pure'
      link: https://react.dev/reference/rules/components-and-hooks-must-be-pure
    - title: 'React — Keeping Components Pure'
      link: https://react.dev/learn/keeping-components-pure
reporter: null
```
