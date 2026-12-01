---
id: RG-CS-010
name: "Divergent Change"
summary: "One class changes for several unrelated reasons, each requiring edits to a different part of its implementation."
source: ai
categories: ["architecture","code-quality"]
architectureStyles: ["agnostic"]
languages: ["agnostic"]
frameworks: ["agnostic"]
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
  - title: "Refactoring.Guru — Divergent Change"
    link: https://refactoring.guru/smells/divergent-change
reporter: null
---

# Divergent Change

## Problem
A class combines behavior driven by different policy changes: product search, display and ordering may all be implemented within one product manager even though their business evolution is independent. Copy-paste or convenience-led growth can collect unrelated modification axes in the same owner. Refactoring.Guru contrasts this with **Shotgun Surgery**: many kinds of change affect *one* class, rather than one kind of change affecting many classes.

## Consequences
A localized requirement forces maintainers to understand unrelated methods and makes regression scope hard to isolate. The owner becomes a bottleneck for independent changes, and shared behavior may be duplicated inappropriately.

## Detection
Map recent change requests to methods and fields. Confirm at least two different reasons to modify one class and examine whether affected method groups share genuine invariants. Do not diagnose from a single broad feature commit or the mere presence of different methods. Distinguish a coherent orchestrator coordinating collaborators from an object implementing all their policies.

## Remediation
Use **Extract Class** to assign each independent change driver a clear owner while preserving coordination at the boundary. When behavior truly belongs to a reusable class hierarchy, consider **Extract Superclass** or **Extract Subclass**, but avoid inheritance without substitutability. Regression-test each policy and its interaction points. Keep distinct from AR-005 when the exact same mixed responsibility is observed; raise one finding.

## Exceptions
A cohesive domain aggregate or transaction coordinator may need to change in response to several related requirements. Splitting it into micro-classes can obscure invariants or replace a readable class with navigation overhead.
