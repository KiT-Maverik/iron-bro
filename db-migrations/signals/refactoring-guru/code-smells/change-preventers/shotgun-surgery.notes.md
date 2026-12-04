# Migration provenance — RG-CS-012

- Original source path: signals/refactoring-guru/code-smells/change-preventers/shotgun-surgery.md
- Historical source ID: RG-CS-012
- Source attribution, basis, literature annotations, and original citations below are source assertions, not authenticated reporter identities, verified incidents, or publication approvals.
- Database-managed UUIDs and category indexes must be allocated only by the trusted importer.

## Original source frontmatter (verbatim)

```yaml
id: RG-CS-012
name: 'Shotgun Surgery'
summary: 'One policy change requires coordinated small edits in many otherwise independent classes or modules.'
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
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 24 §24.2 p. 566 — coordinated changes across classes'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
    - title: 'Refactoring.Guru — Shotgun Surgery'
      link: https://refactoring.guru/smells/shotgun-surgery
    - title: 'Clean Architecture (Robert C. Martin), Chapter 27 — The Kitty Problem; Component-Based Services (supplied PDF pp. 187–191, Figures 27.1–27.4)'
      link: https://www.pearson.com/en-us/subject-catalog/p/clean-architecture-a-craftsmans-guide-to-software-structure-and-design/P200000009528/9780134494166
    - title: 'John K. Ousterhout, A Philosophy of Software Design (1st ed., 2018), Chapters 2 and 5, Sections 2.2–2.3 and 5.2 — change amplification through knowledge leakage'
      link: https://web.stanford.edu/~ouster/cgi-bin/book.php
reporter: null
```
