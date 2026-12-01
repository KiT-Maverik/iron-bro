---
id: RG-CS-003
name: "Primitive Obsession"
summary: "Primitive values obscure domain concepts or allow invalid combinations."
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
  - title: "Refactoring.Guru — Primitive Obsession"
    link: https://refactoring.guru/smells/primitive-obsession
reporter: null
---

# Primitive Obsession

## Problem
Identifiers, units or constrained values travel as interchangeable strings or numbers without adequate invariants.

## Consequences
Values can be confused and validation rules drift between callers.

## Detection
Trace values across boundaries and identify actual ambiguity, repeated validation or invalid states.

## Remediation
Introduce domain types, validated constructors or discriminated unions where they enforce useful invariants.

## Exceptions
Simple local values and transparent serialization formats need not be wrapped.
