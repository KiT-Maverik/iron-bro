---
id: RG-CS-009
name: "Temporary Field"
summary: "Object fields are valid only during particular operations without explicit lifecycle modeling."
source: ai
categories: ["types","code-quality"]
architectureStyles: ["agnostic"]
languages: []
frameworks: []
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
  - title: "Refactoring.Guru — Temporary Field"
    link: https://refactoring.guru/smells/temporary-field
reporter: null
---

# Temporary Field

## Problem
Transient working state is stored alongside persistent state and may be read outside its valid phase.

## Consequences
Stale values and partially initialized states become possible.

## Detection
Trace initialization, reads and resets across calls and concurrent execution; identify reachable invalid states.

## Remediation
Keep working values local or introduce an explicit operation context or lifecycle type.

## Exceptions
Intentional caches and explicitly modeled optional or lifecycle-dependent fields are valid.
