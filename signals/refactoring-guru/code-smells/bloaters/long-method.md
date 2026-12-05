---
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
---

# Long Method

## Problem

A method gradually absorbs branches, loops, validation and side effects because adding another statement feels easier than introducing a named operation. The smell is not a line-count threshold: it appears when distinct intentions are obscured by interleaved control flow or shared mutable locals. A verbose but cohesive algorithm can be easier to understand than artificially fragmented helpers.

## Consequences

A reviewer cannot isolate the preconditions and effects of each phase; changing one path may unintentionally alter another. Repeated rules can hide inside a large body, while unit tests for one decision require setup for the entire routine.

## Detection

Chapter 21's checkout operation interleaves persistent lookup, discount and tax calculations, response formatting and workflow orchestration. To confirm this smell, identify separate policy or infrastructure steps that could be verified independently and measure the resulting test setup or change burden. A long cohesive transaction with a clear invariant is not automatically decomposable.

In the second edition, a broad rental-statement routine hides pricing, loyalty, formatting and state-management levels inside one body. Chapter 10's extraction exercise surfaces actual responsibility boundaries, but the author explicitly rejects mechanical extractions that merely delegate to an equally trivial name and accepts strategic inlining after understanding the design. Confirm a real lost concept or change driver rather than using line count as the verdict.
Trace a representative execution path, labeling each phase, its inputs, outputs and state changes. Look for comments dividing business steps, nested conditions and temporaries reused for unrelated purposes. Confirm that at least one step has a meaningful name and independent reason to change. **AR-005** covers insufficient decomposition of independently useful functions or modules more generally; if the evidence is the same tangled routine, raise one finding rather than both IDs. A checkout routine mixing tax calculation, persistence and receipt delivery is a stronger candidate than a single clearly ordered numerical algorithm.

## Remediation

Apply **Extract Method** to cohesive steps and **Decompose Conditional** to named business decisions. If locals obstruct extraction, evaluate **Replace Temp with Query** for safe calculations, **Introduce Parameter Object** for related inputs or **Preserve Whole Object** without unwanted dependencies. If interdependent local state truly dominates, **Replace Method with Method Object** can contain it. First capture outputs, side-effect order and error paths with tests; avoid extracting a helper that merely forwards every local.

## Exceptions

The appendix preserves disagreement over _how far_ to decompose. Ousterhout shows that tiny methods can hide shared assumptions and force callers to reconstruct one algorithm; Martin values small descriptive abstractions but acknowledges over-decomposition is possible. The two PrimeGenerator rewrites and subsequent performance regression show that a longer cohesive algorithm with a clear contract can be safer and faster than a superficially shorter one with entangled helpers. Do not report this smell solely because of line count, or demand method extraction that breaks meaningful early termination. When extraction specifically creates redundant full traversal on a measured hot path, use **CC-064** rather than duplicate the performance problem as 'Long Method'.
Keep a routine intact when splitting it would obscure a cohesive algorithm, transaction boundary or critical sequence. Generated code and linear scripts need not be decomposed based solely on length.
