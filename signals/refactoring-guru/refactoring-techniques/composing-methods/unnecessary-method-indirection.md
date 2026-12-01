---
id: RG-RT-001
name: "Unnecessary Method Indirection"
summary: "A tiny forwarding function adds navigation without expressing a useful intent or contract."
source: ai
categories: ["code-quality"]
architectureStyles: ["agnostic"]
languages: []
frameworks: []
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
  - title: "Refactoring.Guru — Inline Method"
    link: https://refactoring.guru/inline-method
reporter: null
---

# Unnecessary Method Indirection

## Problem
A method merely calls another operation without validation, adaptation, reuse or a stable public boundary.

## Consequences
Readers follow unnecessary indirection and changes require coordinated editing of trivial wrappers.

## Detection
Trace the call chain and confirm the wrapper adds no domain meaning, protected interface, polymorphism or security boundary.

## Remediation
Move the short body into its caller, update references, and remove the redundant function once consumers and interface compatibility have been checked.

## Exceptions
Named operations may capture intent; ports, adapters, compatibility layers and extension points can justify thin wrappers.
