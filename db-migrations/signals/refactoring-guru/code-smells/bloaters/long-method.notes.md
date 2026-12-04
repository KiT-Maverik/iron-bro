# Migration provenance — RG-CS-001

- Original source path: signals/refactoring-guru/code-smells/bloaters/long-method.md
- Historical source ID: RG-CS-001
- Source attribution, basis, literature annotations, and original citations below are source assertions, not authenticated reporter identities, verified incidents, or publication approvals.
- Database-managed UUIDs and category indexes must be allocated only by the trusted importer.

## Original source frontmatter (verbatim)

```yaml
id: RG-CS-001
name: 'Long Method'
summary: 'A routine accumulates distinct steps or tangled state so that one change requires reasoning about unrelated behavior.'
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
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 7, §§7.1–7.4, pp. 161–175 — routine complexity, cohesion, and length trade-offs; Ch. 24 §24.2 p. 565 — long routines with unrelated responsibilities'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
    - title: 'Refactoring.Guru — Long Method'
      link: https://refactoring.guru/smells/long-method
    - title: 'Refactoring.Guru — Extract Method'
      link: https://refactoring.guru/extract-method
    - title: 'Refactoring.Guru — Replace Method with Method Object'
      link: https://refactoring.guru/replace-method-with-method-object
    - title: 'Robert C. Martin, ub-mode, SKILL.md — Crapper — Review function complexity together with test protection (rev. 3da62bf)'
      link: https://github.com/unclebob/ub-mode/blob/3da62bf3fcfd2034de41f30d920d2739e566171f/SKILL.md
    - title: 'Clean Code (2nd ed.), Chapter 7 — Clean Functions: Small and Stepdown Rule, pp. 138–142'
      link: https://www.pearson.com/en-us/subject-catalog/p/clean-code-a-handbook-of-agile-software-craftsmanship-2nd-edition/P200000013239/9780135398579
    - title: 'Clean Code (2nd ed.), Chapter 10 — One Thing: meaningful extraction and method/class ownership, pp. 211–240'
      link: https://www.pearson.com/en-us/subject-catalog/p/clean-code-a-handbook-of-agile-software-craftsmanship-2nd-edition/P200000013239/9780135398579
    - title: 'Clean Code (2nd ed.), Chapter 21 — Continuous Design: conflated checkout/receipt logic and Confirmability, pp. 408–416'
      link: https://www.pearson.com/en-us/subject-catalog/p/clean-code-a-handbook-of-agile-software-craftsmanship-2nd-edition/P200000013239/9780135398579
    - title: 'Clean Code (2nd ed.), Appendix — Martin/Ousterhout Debate: method length and PrimeGenerator, pp. 563–576, 591–603'
      link: https://www.pearson.com/en-us/subject-catalog/p/clean-code-a-handbook-of-agile-software-craftsmanship-2nd-edition/P200000013239/9780135398579
reporter: null
```
