---
id: RG-RT-007
name: "Unnecessary Reference Lifecycle for Values"
summary: "Value-like data requires shared-identity infrastructure without a domain need."
source: ai
categories: ["architecture","code-quality"]
architectureStyles: ["agnostic"]
languages: []
frameworks: []
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
  - title: "Refactoring.Guru — Change Reference to Value"
    link: https://refactoring.guru/change-reference-to-value
reporter: null
---

# Unnecessary Reference Lifecycle for Values

## Problem
Immutable or rarely changed values are stored behind mutable shared references, registries or factories despite having value semantics.

## Consequences
Unnecessary ownership and synchronization complicate concurrency, testing and data flow.

## Detection
Check whether equality is by content and whether independent instances should be interchangeable; review actual mutation and lifecycle needs.

## Remediation
Make the representation immutable, compare it by value, and allow independent instances without mandatory central registration; remove reference-management infrastructure when safe.

## Exceptions
Entities with identity, shared mutable state or lifecycle semantics require references rather than interchangeable value copies.
