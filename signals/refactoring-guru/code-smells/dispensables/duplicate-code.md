---
id: RG-CS-014
name: "Duplicate Code"
summary: "Equivalent behavior is implemented independently in places expected to follow the same rule."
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
  - title: "Refactoring.Guru — Duplicate Code"
    link: https://refactoring.guru/smells/duplicate-code
  - title: "Refactoring.Guru — Replace Temp with Query"
    link: https://refactoring.guru/replace-temp-with-query
reporter: null
---

# Duplicate Code

## Problem
Identical or conceptually equivalent logic is maintained in more than one place. It often grows through copying a nearly suitable fragment or through independent feature development; sometimes two different algorithms perform the same job. Superficial textual similarity is only a clue: the smell requires a shared rule or change driver.

## Consequences
Bug fixes and policy changes may reach only one copy, leaving inconsistent outputs. Separate implementations expand test and review effort, and repeated code can conceal the canonical behavior.

## Detection
Compare copied fragments, similar operations in siblings and differently written algorithms with the same contract. Check that inputs, outputs, error handling and evolution genuinely coincide; ask whether one expected change must update all copies. A repeated test setup or deliberate independent bounded-context implementation may be legitimate. **AR-008** concerns creation of a parallel implementation; for one duplicate root cause, report a single finding.

## Remediation
Use **Extract Method** within one class; for sibling subclasses, evaluate **Pull Up Field**, **Pull Up Constructor Body** or **Form Template Method** only if the shared hierarchy is sound. For unrelated classes, **Extract Class** and composition may be preferable to **Extract Superclass**. Use **Substitute Algorithm** when truly equivalent algorithms can be consolidated. **Consolidate Conditional Expression** or **Consolidate Duplicate Conditional Fragments** addresses repeated condition logic. Capture representative behavior and edge cases before deduplicating; sharing code that will evolve independently creates coupling.

## Exceptions
Similar syntax can implement different domain obligations, or duplication may intentionally isolate independent modules, deployment boundaries or readable tests. Do not collapse copies if the extracted abstraction is less clear than the original implementations.
