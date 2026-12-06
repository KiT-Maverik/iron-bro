---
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
---

# Unnecessary Method Indirection

## Problem

A helper adds another hop to a call chain but provides neither a useful semantic name nor behavior, encapsulation or compatibility. For example, a private `doWork()` that only invokes `performWork()` with identical arguments may force navigation without establishing any new contract. A one-line method is not inherently redundant.

## Consequences

Readers follow unnecessary indirection and changes require coordinated editing of trivial wrappers.

## Detection

The appendix gives two opposed perspectives: Ousterhout's **shallow methods** hide little detail behind additional interfaces, and tightly coupled helpers force readers to jump between them; Martin argues that well-named method boundaries can still be useful for expressing separate concerns and that inlining is available when a split fails. Confirm a _real shallow forwarding interface or hidden cross-call state condition_ in the target code; neither small method size nor the authors' disagreement alone creates a finding. When the root cause is a hidden temporal prerequisite, prefer **CC-018**, not duplicate method-indirection findings.

In Chapter 10, the author cautions that extracting an entire function into a pure delegator or splitting two trivial assignment lines into helpers adds **no meaningful abstraction**; he also acknowledges that deeply entangled helper functions can be worse than one cohesive unit and that strategic inlining after exploration may be wise. Weigh the informational value of a helper's name against actual navigation cost, not its line count.
Find trivial wrappers, then trace their callers, overrides, visibility and delegated implementation. Check whether the wrapper names a business step, protects API stability, enforces authorization, supports dependency substitution or is used as a framework hook. Report only when removing the hop has a concrete readability or maintenance benefit, not just because the body is short. Distinguish from **Middle Man** (RG-CS-023), which concerns a class dominated by pass-through delegation; one root cause merits one finding.

## Remediation

Use **Inline Method** selectively where the helper's name is no clearer than its implementation. Replace call sites, preserve receiver binding and evaluation order, and remove the method only after checking overrides, reflection, public consumers and stack/error behavior. Prefer retaining a concise, intent-revealing helper over expanding a complex caller.

## Exceptions

A tiny domain operation, adapter, interface implementation, security boundary, test seam or compatibility alias can be valuable precisely because its public contract is stable. Do not inline methods only to decrease function count.
