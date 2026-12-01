---
id: RG-RT-004
name: "Parameter Reassignment Hides Original Input"
summary: "Overwriting input parameters obscures the original argument and may affect callers."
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
  - title: "Refactoring.Guru — Remove Assignments to Parameters"
    link: https://refactoring.guru/remove-assignments-to-parameters
reporter: null
---

# Parameter Reassignment Hides Original Input

## Problem
A parameter is assigned a new value or a mutable parameter object is modified as part of local normalization.

## Consequences
Readers cannot readily distinguish caller-provided input from derived state; mutable arguments may acquire unintended side effects.

## Detection
Check reassignment and mutation paths, language passing semantics and caller expectations; determine whether original input and normalized value must be distinguished.

## Remediation
Leave the incoming parameter untouched, store normalized or derived data in a clearly named local, and return a new value or make intentional mutation explicit in the contract.

## Exceptions
Inout/ref APIs and algorithms whose documented purpose is mutation may intentionally update parameters.
