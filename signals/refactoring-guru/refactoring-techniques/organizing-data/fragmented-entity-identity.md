---
id: RG-RT-006
name: "Fragmented Entity Identity"
summary: "Multiple mutable copies of a single logical entity lack an intentional ownership strategy."
source: ai
categories: ["architecture","types"]
architectureStyles: ["agnostic"]
languages: []
frameworks: []
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
  - title: "Refactoring.Guru — Change Value to Reference"
    link: https://refactoring.guru/change-value-to-reference
reporter: null
---

# Fragmented Entity Identity

## Problem
Consumers independently instantiate and mutate representations of the same entity identity.

## Consequences
Updates can diverge or force fragile synchronization between contexts.

## Detection
Distinguish entity identities from equal immutable values; trace whether clients expect changes to the entity to propagate and whether copies can drift.

## Remediation
Introduce a clearly owned entity representation or identity map and let clients reference it through explicit interfaces; define update and lifecycle semantics.

## Exceptions
Immutable snapshots, event-sourced models and distributed replicas can be intentional when reconciliation is explicit.
