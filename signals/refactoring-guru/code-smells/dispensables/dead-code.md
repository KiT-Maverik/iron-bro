---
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
---

# Dead Code

## Problem

A variable, parameter, field, function, class, file or conditional branch is left behind after a feature is removed or logic changes. The key is absence of supported runtime or contract use, not age or lack of obvious local references. An unreachable conditional can also indicate a mistaken assumption rather than harmless residue.

## Consequences

Obsolete paths obscure available capabilities, leave unnecessary dependencies or misleading APIs, and may lead future developers or agents to extend discarded behavior. Dead branches can hide missing coverage or contradictions in control flow.

## Detection

Chapter 28 describes a retired trading algorithm still deployed behind a flag. Although the author calls it dead code, it was **operationally reachable** through an older flag interpretation. Determine whether the implementation is truly unsupported and unreachable or still an active legacy compatibility path. For a repurposed control activating that older path across releases, **CC-058** diagnoses the narrower release hazard. Do not mistake a flag-off default for proof that a branch can never execute.
Combine static reference search, reachability analysis and IDE diagnostics with an inventory of entrypoints, reflection, dynamic imports, configuration, public consumers and deployments. Prove that the symbol or branch has no supported user; a string reference or externally invoked export may escape static analysis. Distinguish **AR-012** (dead-code accumulation) and **AR-019** (incomplete migration cleanup), which focus on broader repository and migration consequences; do not file multiple findings for the same obsolete symbol.

## Remediation

Delete verified unused variables, methods, branches and files; apply **Remove Parameter** to a truly redundant argument. If an obsolete class remains in a hierarchy, **Inline Class** or **Collapse Hierarchy** can simplify it after confirming substitutability and clients. Remove associated tests only if they solely cover unsupported behavior, then run affected builds, entrypoint tests and compatibility checks. Preserve history in version control rather than commenting out old code. Chapter 5 distinguishes a private, temporary debugging technique from committed commented-out code that falsely appears to retain a supported option; if a disabled path is intentionally retained for a concrete rollout/compatibility reason, document that rationale rather than treating it as automatic dead code.

A truly unused argument can be removed with **Remove Parameter** after checking positional calls, generated bindings, overrides, public callers and serialization contracts. **Collapse Hierarchy** is suitable only when a class layer contributes no distinct behavior or contract; locally absent references are not proof that a published subtype is unsupported.

## Exceptions

Plugin entrypoints, reflective consumers, external packages, rollout flags and backward-compatibility commitments may make locally unreferenced code live. If evidence is incomplete, describe the uncertainty rather than recommending deletion.
