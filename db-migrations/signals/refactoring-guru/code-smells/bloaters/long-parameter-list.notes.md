# Migration provenance — RG-CS-004

- Original source path: signals/refactoring-guru/code-smells/bloaters/long-parameter-list.md
- Historical source ID: RG-CS-004
- Source attribution, basis, literature annotations, and original citations below are source assertions, not authenticated reporter identities, verified incidents, or publication approvals.
- Database-managed UUIDs and category indexes must be allocated only by the trusted importer.

## Original source frontmatter (verbatim)

```yaml
id: RG-CS-004
name: 'Long Parameter List'
summary: "A callable requires callers to coordinate a confusing set of arguments or reconstruct another object's data."
source: ai
categories: ['code-quality', 'api']
architectureStyles: ['agnostic']
languages: ['agnostic']
frameworks: ['agnostic']
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
    - title: 'Dan Bergh Johnsson et al., Secure by Design (2019), Ch. 12 §12.2, pp. 297–303 — ambiguous same-typed arguments'
      link: 'https://www.manning.com/books/secure-by-design'
    - title: 'Refactoring.Guru — Long Parameter List'
      link: https://refactoring.guru/smells/long-parameter-list
    - title: 'Refactoring.Guru — Introduce Parameter Object'
      link: https://refactoring.guru/introduce-parameter-object
    - title: 'Refactoring.Guru — Preserve Whole Object'
      link: https://refactoring.guru/preserve-whole-object
    - title: 'Refactoring.Guru — Replace Parameter with Explicit Methods'
      link: https://refactoring.guru/replace-parameter-with-explicit-methods
    - title: 'Refactoring.Guru — Replace Parameter with Method Call'
      link: https://refactoring.guru/replace-parameter-with-method-call
    - title: 'Clean Code (2nd ed.), Chapter 7 — Clean Functions: Insulated function boundaries, pp. 148–151'
      link: https://www.pearson.com/en-us/subject-catalog/p/clean-code-a-handbook-of-agile-software-craftsmanship-2nd-edition/P200000013239/9780135398579
    - title: 'Clean Code (2nd ed.), Chapter 8 — Function Heuristics: Function Arguments and Flag Arguments, pp. 159–163'
      link: https://www.pearson.com/en-us/subject-catalog/p/clean-code-a-handbook-of-agile-software-craftsmanship-2nd-edition/P200000013239/9780135398579
    - title: 'Steven van Deursen and Mark Seemann, Dependency Injection: Principles, Practices, and Patterns (Manning, 2019), Ch. 6 §6.1.1 — Recognizing Constructor Over-injection, pp. 164–167'
      link: https://www.manning.com/books/dependency-injection-principles-practices-patterns
    - title: 'Dan Vanderkam, Effective TypeScript (2nd ed., 2024), Item 38 — Avoid Repeated Parameters of the Same Type'
      link: https://github.com/danvk/effective-typescript/blob/main/samples/ch-design/same-type-params.md
    - title: 'Refactoring.Guru — Builder'
      link: https://refactoring.guru/design-patterns/builder
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 7, §7.5, pp. 174–180 — parameter abstraction and coordination; Ch. 13, §13.1, pp. 322–323 — meaningful structured parameter groups; Ch. 24 §24.2 pp. 566, 568–569 — long signatures and manual call preparation'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
reporter: null
```
