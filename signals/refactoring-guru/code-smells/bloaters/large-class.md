---
id: RG-CS-002
name: "Large Class"
summary: "A class or module owns several independently changing responsibilities."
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
  - title: "Refactoring.Guru — Large Class"
    link: https://refactoring.guru/smells/large-class
  - title: "Refactoring.Guru — Extract Class"
    link: https://refactoring.guru/extract-class
reporter: null
---

# Large Class

## Problem
Unrelated policies, state and integrations share a single owner.

## Consequences
Changes interfere with each other and isolated tests become difficult.

## Detection
Map methods and fields to responsibilities and inspect change history for independent reasons to modify them.

## Remediation
Group state and behavior by cohesive responsibility, extract a focused unit with explicit ownership, and delegate from the original entrypoint where necessary. Move only the fields required by the extracted behavior and preserve externally observable contracts.

## Exceptions
A large but cohesive generated class, adapter or aggregate may be appropriate.
