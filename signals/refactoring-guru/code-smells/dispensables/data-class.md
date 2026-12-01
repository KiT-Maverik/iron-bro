---
id: RG-CS-015
name: "Data Class"
summary: "A mutable data holder exposes invariants that unrelated consumers must enforce themselves."
source: ai
categories: ["architecture"]
architectureStyles: ["agnostic"]
languages: []
frameworks: []
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
  - title: "Refactoring.Guru — Data Class"
    link: https://refactoring.guru/smells/data-class
reporter: null
---

# Data Class

## Problem
Behavior that protects a domain object's consistency is scattered among callers.

## Consequences
Invalid state and inconsistent updates can occur.

## Detection
Identify mutable fields, repeated invariant checks and operations that bypass intended rules.

## Remediation
Place invariant enforcement at the domain boundary using methods, validated functions or immutable values.

## Exceptions
DTOs, projections, immutable records and functional architectures legitimately separate data and behavior.
