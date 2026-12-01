---
id: RG-CS-012
name: "Shotgun Surgery"
summary: "A single policy change requires coordinated edits across otherwise unrelated locations."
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
  - title: "Refactoring.Guru — Shotgun Surgery"
    link: https://refactoring.guru/smells/shotgun-surgery
reporter: null
---

# Shotgun Surgery

## Problem
Knowledge of one rule is dispersed rather than owned at a clear boundary.

## Consequences
Partial updates produce inconsistent behavior and make change costly.

## Detection
Trace a representative change through history and distinguish mandatory repeated edits from legitimate integration updates.

## Remediation
Centralize the policy or contract and derive dependent representations where feasible.

## Exceptions
Cross-cutting migrations and deliberate independent deployments can legitimately require multiple edits.
