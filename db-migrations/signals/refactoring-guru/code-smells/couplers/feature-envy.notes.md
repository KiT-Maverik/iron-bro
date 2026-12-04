# Migration provenance — RG-CS-019

- Original source path: signals/refactoring-guru/code-smells/couplers/feature-envy.md
- Historical source ID: RG-CS-019
- Source attribution, basis, literature annotations, and original citations below are source assertions, not authenticated reporter identities, verified incidents, or publication approvals.
- Database-managed UUIDs and category indexes must be allocated only by the trusted importer.

## Original source frontmatter (verbatim)

```yaml
id: RG-CS-019
name: 'Feature Envy'
summary: "An operation relies on another object's domain data more than its own, suggesting misplaced behavior."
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
    - title: "Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 24 §24.2 p. 566 — code uses another class's features"
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
    - title: 'Refactoring.Guru — Feature Envy'
      link: https://refactoring.guru/smells/feature-envy
    - title: 'Refactoring.Guru — Move Method'
      link: https://refactoring.guru/move-method
    - title: 'Clean Code (2nd ed.), Chapter 13 — Clean Classes: Moving isLate and calculateLateFine toward their domain owner, pp. 275–284'
      link: https://www.pearson.com/en-us/subject-catalog/p/clean-code-a-handbook-of-agile-software-craftsmanship-2nd-edition/P200000013239/9780135398579
reporter: null
```
