# Migration provenance — RG-CS-017

- Original source path: signals/refactoring-guru/code-smells/dispensables/lazy-class.md
- Historical source ID: RG-CS-017
- Source attribution, basis, literature annotations, and original citations below are source assertions, not authenticated reporter identities, verified incidents, or publication approvals.
- Database-managed UUIDs and category indexes must be allocated only by the trusted importer.

## Original source frontmatter (verbatim)

```yaml
id: RG-CS-017
name: 'Lazy Class'
summary: 'A class or subclass persists without enough useful behavior or boundary value to justify its maintenance cost.'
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
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 24 §24.2 p. 567 — low-value classes with no useful responsibility'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
    - title: 'Refactoring.Guru — Lazy Class'
      link: https://refactoring.guru/smells/lazy-class
    - title: 'Refactoring.Guru — Inline Class'
      link: https://refactoring.guru/inline-class
    - title: 'Refactoring.Guru — Replace Subclass with Fields'
      link: https://refactoring.guru/replace-subclass-with-fields
    - title: 'Refactoring.Guru — Collapse Hierarchy'
      link: https://refactoring.guru/collapse-hierarchy
    - title: 'John K. Ousterhout, A Philosophy of Software Design (1st ed., 2018), Chapter 4, Sections 4.5–4.6 — shallow modules and classitis'
      link: https://web.stanford.edu/~ouster/cgi-bin/book.php
    - title: 'William J. Brown et al., AntiPatterns (1998), Ch. 5 — Poltergeists (source PDF pp. 57–60)'
      link: https://www.wiley-vch.de/en/areas-interest/computing-computer-sciences/computer-science-17cs/object-technologies-17cs6/antipatterns-978-0-471-19713-3
reporter: null
```
