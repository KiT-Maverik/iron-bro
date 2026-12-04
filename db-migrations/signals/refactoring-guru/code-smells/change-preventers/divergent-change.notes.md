# Migration provenance — RG-CS-010

- Original source path: signals/refactoring-guru/code-smells/change-preventers/divergent-change.md
- Historical source ID: RG-CS-010
- Source attribution, basis, literature annotations, and original citations below are source assertions, not authenticated reporter identities, verified incidents, or publication approvals.
- Database-managed UUIDs and category indexes must be allocated only by the trusted importer.

## Original source frontmatter (verbatim)

```yaml
id: RG-CS-010
name: 'Divergent Change'
summary: 'One class changes for several unrelated reasons, each requiring edits to a different part of its implementation.'
source: ai
categories: ['architecture', 'code-quality']
architectureStyles: ['agnostic']
languages: ['agnostic']
frameworks: ['agnostic']
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 24 §24.2 p. 566 — separate change drivers inside one class'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
    - title: 'Refactoring.Guru — Divergent Change'
      link: https://refactoring.guru/smells/divergent-change
    - title: 'Clean Architecture (Robert C. Martin), Chapter 7 — SRP; Employee Class and Actor-Specific Changes (supplied PDF pp. 64–69, Figures 7.1–7.5)'
      link: https://www.pearson.com/en-us/subject-catalog/p/clean-architecture-a-craftsmans-guide-to-software-structure-and-design/P200000009528/9780134494166
reporter: null
```
