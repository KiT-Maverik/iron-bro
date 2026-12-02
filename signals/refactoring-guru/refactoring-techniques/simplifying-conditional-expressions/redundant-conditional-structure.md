---
id: RG-RT-011
name: "Redundant Conditional Structure"
summary: "Branches repeat the same outcome or statements without independently meaningful distinctions."
source: ai
categories: ["code-quality"]
architectureStyles: ["agnostic"]
languages: ["agnostic"]
frameworks: ["agnostic"]
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
  - title: "Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 15, §§15.1–15.2, pp. 356–361 — simplify branch decisions without losing distinctions; Ch. 19 §19.1 pp. 434–438 — simplify boolean structure and remove redundant tests"
    link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
  - title: "Refactoring.Guru — Consolidate Conditional Expression"
    link: https://refactoring.guru/consolidate-conditional-expression
  - title: "Refactoring.Guru — Consolidate Duplicate Conditional Fragments"
    link: https://refactoring.guru/consolidate-duplicate-conditional-fragments
reporter: null
---

# Redundant Conditional Structure

## Problem
Several conditions lead to the same outcome or branches repeat a common operation without a meaningful distinction. For example, two independent checks each return the same error while expressing the same eligibility rule, or both branches call identical cleanup code. Similar text alone does not guarantee equivalent behavior.

## Consequences
The control flow obscures common intent and modifications drift across branches.

## Detection
Compare branch outcomes **and observable effects**, including logging, exceptions, mutation, short-circuiting and termination. Prove that repeated operations serve the same purpose and can execute at the proposed shared location for every path. Check whether guards intentionally distinguish error reasons or authorization states; an equal return value is insufficient evidence.

## Remediation
Apply **Consolidate Conditional Expression** for truly equivalent decisions, ideally naming a coherent predicate, or **Consolidate Duplicate Conditional Fragments** for common operations. Place shared work only where it preserves which paths execute it, execution order, early returns and exception behavior. Add branch tests before deleting conditions.

## Exceptions
Distinct diagnostics, auditing, priority/precedence requirements or independent change drivers can justify similar-looking checks. Do not merge conditions when this hides critical decisions or changes side effects.
