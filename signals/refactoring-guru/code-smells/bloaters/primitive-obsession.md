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
  - title: "Refactoring.Guru — Replace Data Value with Object"
    link: https://refactoring.guru/replace-data-value-with-object
  - title: "Refactoring.Guru — Replace Type Code with Class"
    link: https://refactoring.guru/replace-type-code-with-class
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
When a primitive represents a domain concept with important rules, introduce a named validated value type or object that holds the relevant behavior and invariants; migrate call sites incrementally. For significant type codes, use a closed discriminated representation or value object instead of freely interchangeable strings and numbers.

## Exceptions
Simple local values and transparent serialization formats need not be wrapped.
