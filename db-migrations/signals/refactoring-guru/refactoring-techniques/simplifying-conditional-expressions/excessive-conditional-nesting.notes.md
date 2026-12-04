# Migration provenance — RG-RT-013

- Original source path: signals/refactoring-guru/refactoring-techniques/simplifying-conditional-expressions/excessive-conditional-nesting.md
- Historical source ID: RG-RT-013
- Source attribution, basis, literature annotations, and original citations below are source assertions, not authenticated reporter identities, verified incidents, or publication approvals.
- Database-managed UUIDs and category indexes must be allocated only by the trusted importer.

## Original source frontmatter (verbatim)

```yaml
id: RG-RT-013
name: 'Excessive Conditional Nesting'
summary: 'Nested conditions bury the successful path or make edge cases difficult to follow.'
source: ai
categories: ['code-quality']
architectureStyles: ['agnostic']
languages: ['agnostic']
frameworks: ['agnostic']
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 17 §17.1 pp. 391–393; Ch. 19 §19.4 pp. 445–454 — guard clauses and layered nesting'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
    - title: 'Refactoring.Guru — Replace Nested Conditional with Guard Clauses'
      link: https://refactoring.guru/replace-nested-conditional-with-guard-clauses
    - title: 'Clean Code (2nd ed.), Chapter 8 — Function Heuristics: Error Codes and extracted error handling, pp. 165–168'
      link: https://www.pearson.com/en-us/subject-catalog/p/clean-code-a-handbook-of-agile-software-craftsmanship-2nd-edition/P200000013239/9780135398579
reporter: null
```
