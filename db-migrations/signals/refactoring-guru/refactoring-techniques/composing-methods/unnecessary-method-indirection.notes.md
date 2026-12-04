# Migration provenance — RG-RT-001

- Original source path: signals/refactoring-guru/refactoring-techniques/composing-methods/unnecessary-method-indirection.md
- Historical source ID: RG-RT-001
- Source attribution, basis, literature annotations, and original citations below are source assertions, not authenticated reporter identities, verified incidents, or publication approvals.
- Database-managed UUIDs and category indexes must be allocated only by the trusted importer.

## Original source frontmatter (verbatim)

```yaml
id: RG-RT-001
name: 'Unnecessary Method Indirection'
summary: 'A tiny forwarding function adds navigation without expressing a useful intent or contract.'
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
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 24 §24.3 p. 573 — inline trivial forwarding routines'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
    - title: 'Refactoring.Guru — Inline Method'
      link: https://refactoring.guru/inline-method
    - title: 'Clean Code (2nd ed.), Chapter 10 — One Thing: meaningful extraction, entanglement and strategic inlining, pp. 212–217, 239–240'
      link: https://www.pearson.com/en-us/subject-catalog/p/clean-code-a-handbook-of-agile-software-craftsmanship-2nd-edition/P200000013239/9780135398579
    - title: 'Clean Code (2nd ed.), Appendix — Martin/Ousterhout Debate: shallow interfaces and entangled helpers, pp. 563–576'
      link: https://www.pearson.com/en-us/subject-catalog/p/clean-code-a-handbook-of-agile-software-craftsmanship-2nd-edition/P200000013239/9780135398579
    - title: 'John K. Ousterhout, A Philosophy of Software Design (1st ed., 2018), Chapters 7 and 9, Sections 7.1–7.3 and 9.8 — pass-through layers and over-splitting methods'
      link: https://web.stanford.edu/~ouster/cgi-bin/book.php
reporter: null
```
