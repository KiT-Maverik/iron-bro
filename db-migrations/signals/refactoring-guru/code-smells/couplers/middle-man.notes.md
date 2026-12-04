# Migration provenance — RG-CS-023

- Original source path: signals/refactoring-guru/code-smells/couplers/middle-man.md
- Historical source ID: RG-CS-023
- Source attribution, basis, literature annotations, and original citations below are source assertions, not authenticated reporter identities, verified incidents, or publication approvals.
- Database-managed UUIDs and category indexes must be allocated only by the trusted importer.

## Original source frontmatter (verbatim)

```yaml
id: RG-CS-023
name: 'Middle Man'
summary: 'A class mostly forwards calls to another object without providing useful behavior or a justified boundary.'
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
    - title: 'Refactoring.Guru — Middle Man'
      link: https://refactoring.guru/smells/middle-man
    - title: 'Refactoring.Guru — Remove Middle Man'
      link: https://refactoring.guru/remove-middle-man
    - title: 'Refactoring.Guru — Replace Delegation with Inheritance'
      link: https://refactoring.guru/replace-delegation-with-inheritance
    - title: 'John K. Ousterhout, A Philosophy of Software Design (1st ed., 2018), Chapter 7, Sections 7.1–7.3 — pass-through methods, interface duplication and decorators'
      link: https://web.stanford.edu/~ouster/cgi-bin/book.php
    - title: 'William J. Brown et al., AntiPatterns (1998), Ch. 5 — Poltergeists (source PDF pp. 57–60)'
      link: https://www.wiley-vch.de/en/areas-interest/computing-computer-sciences/computer-science-17cs/object-technologies-17cs6/antipatterns-978-0-471-19713-3
    - title: 'Refactoring.Guru — Decorator'
      link: https://refactoring.guru/design-patterns/decorator
    - title: 'Refactoring.Guru — Facade'
      link: https://refactoring.guru/design-patterns/facade
    - title: 'Refactoring.Guru — Proxy'
      link: https://refactoring.guru/design-patterns/proxy
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 24 §24.2 p. 567 — intermediary only forwards calls'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
reporter: null
```
