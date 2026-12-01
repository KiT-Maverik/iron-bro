---
id: RG-CS-023
name: "Middle Man"
summary: "A delegation layer adds no meaningful policy, translation or boundary."
source: ai
categories: ["architecture","code-quality"]
architectureStyles: ["agnostic"]
languages: []
frameworks: []
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
  - title: "Refactoring.Guru — Middle Man"
    link: https://refactoring.guru/smells/middle-man
reporter: null
---

# Middle Man

## Problem
Calls are forwarded almost unchanged through an additional abstraction.

## Consequences
Navigation and maintenance grow without corresponding isolation.

## Detection
Inspect forwarding methods and check whether the layer supplies authorization, adaptation, stability or another concrete benefit.

## Remediation
Remove or consolidate unnecessary forwarding while preserving legitimate contracts.

## Exceptions
Facades, ports and adapters can be thin yet provide important architectural isolation.
