# Migration provenance — RG-CS-016

- Original source path: signals/refactoring-guru/code-smells/dispensables/dead-code.md
- Historical source ID: RG-CS-016
- Source attribution, basis, literature annotations, and original citations below are source assertions, not authenticated reporter identities, verified incidents, or publication approvals.
- Database-managed UUIDs and category indexes must be allocated only by the trusted importer.

## Original source frontmatter (verbatim)

```yaml
id: RG-CS-016
name: 'Dead Code'
summary: 'Unused or unreachable implementation remains after its last supported execution or contractual consumer disappears.'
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
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 10, §10.8, p. 257 — unused variables; Ch. 24 §24.3 p. 573 — eliminate unused parameters'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
    - title: 'Refactoring.Guru — Dead Code'
      link: https://refactoring.guru/smells/dead-code
    - title: 'Refactoring.Guru — Remove Parameter'
      link: https://refactoring.guru/remove-parameter
    - title: 'Refactoring.Guru — Collapse Hierarchy'
      link: https://refactoring.guru/collapse-hierarchy
    - title: 'Clean Code (2nd ed.), Chapter 5 — Commented-Out Code, pp. 107–108'
      link: https://www.pearson.com/en-us/subject-catalog/p/clean-code-a-handbook-of-agile-software-craftsmanship-2nd-edition/P200000013239/9780135398579
    - title: 'Clean Code (2nd ed.), Chapter 28 — No Harm to Structure: dormant but still executable Power-Peg, pp. 499–500'
      link: https://www.pearson.com/en-us/subject-catalog/p/clean-code-a-handbook-of-agile-software-craftsmanship-2nd-edition/P200000013239/9780135398579
    - title: 'William J. Brown et al., AntiPatterns (1998), Ch. 5 — Lava Flow (source PDF pp. 49–54)'
      link: https://www.wiley-vch.de/en/areas-interest/computing-computer-sciences/computer-science-17cs/object-technologies-17cs6/antipatterns-978-0-471-19713-3
reporter: null
```
