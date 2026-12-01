---
id: RG-CS-004
name: "Long Parameter List"
summary: "A callable contract requires callers to coordinate too many independent arguments."
source: ai
categories: ["code-quality","api"]
architectureStyles: ["agnostic"]
languages: []
frameworks: []
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
  - title: "Refactoring.Guru — Long Parameter List"
    link: https://refactoring.guru/smells/long-parameter-list
reporter: null
---

# Long Parameter List

## Problem
Related options or state are passed separately, obscuring intent and constraints.

## Consequences
Calls become error-prone and signature changes spread.

## Detection
Inspect call sites for reordered arguments, recurring groups, incompatible options or excessive knowledge of internals.

## Remediation
Group cohesive parameters, derive redundant values or split distinct operations.

## Exceptions
Stable explicit signatures for algorithms or interoperability may be clearer than an opaque options object.
