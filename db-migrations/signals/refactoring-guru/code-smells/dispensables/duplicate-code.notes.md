# Migration provenance — RG-CS-014

- Original source path: signals/refactoring-guru/code-smells/dispensables/duplicate-code.md
- Historical source ID: RG-CS-014
- Source attribution, basis, literature annotations, and original citations below are source assertions, not authenticated reporter identities, verified incidents, or publication approvals.
- Database-managed UUIDs and category indexes must be allocated only by the trusted importer.

## Original source frontmatter (verbatim)

```yaml
id: RG-CS-014
name: 'Duplicate Code'
summary: 'Equivalent behavior is implemented independently in places expected to follow the same rule.'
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
    - title: 'Dan Bergh Johnsson et al., Secure by Design (2019), Ch. 12 §12.5, pp. 310–313 — duplicated knowledge versus coincidental textual similarity'
      link: 'https://www.manning.com/books/secure-by-design'
    - title: 'Refactoring.Guru — Duplicate Code'
      link: https://refactoring.guru/smells/duplicate-code
    - title: 'Refactoring.Guru — Replace Temp with Query'
      link: https://refactoring.guru/replace-temp-with-query
    - title: 'Refactoring.Guru — Parameterize Method'
      link: https://refactoring.guru/parameterize-method
    - title: 'Refactoring.Guru — Pull Up Field'
      link: https://refactoring.guru/pull-up-field
    - title: 'Refactoring.Guru — Pull Up Method'
      link: https://refactoring.guru/pull-up-method
    - title: 'Refactoring.Guru — Pull Up Constructor Body'
      link: https://refactoring.guru/pull-up-constructor-body
    - title: 'Refactoring.Guru — Extract Superclass'
      link: https://refactoring.guru/extract-superclass
    - title: 'Refactoring.Guru — Form Template Method'
      link: https://refactoring.guru/form-template-method
    - title: 'Robert C. Martin, ub-mode, SKILL.md — Dryer — Use similarity as a clue to shared duplicated decisions (rev. 3da62bf)'
      link: https://github.com/unclebob/ub-mode/blob/3da62bf3fcfd2034de41f30d920d2739e566171f/SKILL.md
    - title: 'Clean Code (2nd ed.), Chapter 8 — Function Heuristics: DRY; Accidental versus Essential Duplication, pp. 169–177'
      link: https://www.pearson.com/en-us/subject-catalog/p/clean-code-a-handbook-of-agile-software-craftsmanship-2nd-edition/P200000013239/9780135398579
    - title: 'Clean Architecture (Robert C. Martin), Chapter 16 — Duplication (supplied PDF pp. 129–130)'
      link: https://www.pearson.com/en-us/subject-catalog/p/clean-architecture-a-craftsmans-guide-to-software-structure-and-design/P200000009528/9780134494166
    - title: 'Clean Code (2nd ed.), Chapter 18 — Simple Design: Minimize Duplication and Accidental Duplication, pp. 337–339'
      link: https://www.pearson.com/en-us/subject-catalog/p/clean-code-a-handbook-of-agile-software-craftsmanship-2nd-edition/P200000013239/9780135398579
    - title: 'Clean Architecture (James Grenning), Chapter 29 — DRY Conditional Compilation Directives (supplied PDF p. 207)'
      link: https://www.pearson.com/en-us/subject-catalog/p/clean-architecture-a-craftsmans-guide-to-software-structure-and-design/P200000009528/9780134494166
    - title: 'Clean Architecture (Robert C. Martin), Chapter 7 — SRP; Accidental Sharing of Non-Overtime Hours (supplied PDF pp. 65–67, Figures 7.1–7.3)'
      link: https://www.pearson.com/en-us/subject-catalog/p/clean-architecture-a-craftsmans-guide-to-software-structure-and-design/P200000009528/9780134494166
    - title: 'John K. Ousterhout, A Philosophy of Software Design (1st ed., 2018), Chapters 5 and 9, Sections 5.2 and 9.1–9.3 — shared knowledge and duplicated implementation'
      link: https://web.stanford.edu/~ouster/cgi-bin/book.php
    - title: 'William J. Brown et al., AntiPatterns (1998), Ch. 5 — Cut-and-Paste Programming (source PDF pp. 74–77)'
      link: https://www.wiley-vch.de/en/areas-interest/computing-computer-sciences/computer-science-17cs/object-technologies-17cs6/antipatterns-978-0-471-19713-3
    - title: 'Refactoring.Guru — Template Method'
      link: https://refactoring.guru/design-patterns/template-method
    - title: 'Refactoring.Guru — Decorator'
      link: https://refactoring.guru/design-patterns/decorator
    - title: 'Refactoring.Guru — Chain of Responsibility'
      link: https://refactoring.guru/design-patterns/chain-of-responsibility
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 24 §24.2 p. 565 — duplicated behavior and parallel maintenance'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
reporter: null
```
