---
id: RG-CS-022
name: "Message Chains"
summary: "Consumers traverse unstable object relationships to perform an operation."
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
  - title: "Refactoring.Guru — Message Chains"
    link: https://refactoring.guru/smells/message-chains
  - title: "Refactoring.Guru — Hide Delegate"
    link: https://refactoring.guru/hide-delegate
reporter: null
---

# Message Chains

## Problem
A caller relies on multiple intermediate representations that are not part of its intended contract.

## Consequences
Changes to intermediate structures propagate across callers.

## Detection
Trace chained access and determine whether it crosses ownership boundaries or depends on unstable structure.

## Remediation
Expose a focused operation through the owner of the relevant relationship rather than making consumers traverse internal objects. Avoid proliferating trivial forwarding methods that conceal no meaningful boundary.

## Exceptions
Fluent APIs, immutable data projections and intentional query builders can use long chains clearly.
