---
id: RG-CS-007
name: "Refused Bequest"
summary: "A subtype cannot honor meaningful parts of its inherited contract."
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
  - title: "Refactoring.Guru — Refused Bequest"
    link: https://refactoring.guru/smells/refused-bequest
reporter: null
---

# Refused Bequest

## Problem
Inheritance is used for reuse even though inherited operations do not fit the subtype.

## Consequences
Clients relying on the base contract encounter unexpected behavior.

## Detection
Inspect overrides that throw, ignore operations or weaken guarantees; test substitutability against actual clients.

## Remediation
Use composition or narrower capability interfaces; move shared implementation into suitable helpers.

## Exceptions
Optional operations explicitly modeled in the base contract and valid framework hooks are not violations.
