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
  - title: "Refactoring.Guru — Remove Middle Man"
    link: https://refactoring.guru/remove-middle-man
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
Eliminate pass-through methods or redirect callers toward an appropriate supported collaborator, while retaining boundaries that provide policy, security, stability or adaptation.

## Exceptions
Facades, ports and adapters can be thin yet provide important architectural isolation.
