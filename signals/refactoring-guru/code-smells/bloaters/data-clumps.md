---
id: RG-CS-005
name: "Data Clumps"
summary: "The same cohesive group of values repeatedly travels together without a shared representation."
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
  - title: "Refactoring.Guru — Data Clumps"
    link: https://refactoring.guru/smells/data-clumps
reporter: null
---

# Data Clumps

## Problem
Related fields are independently declared and passed across several contracts.

## Consequences
Changes to the group can drift and shared invariants are difficult to enforce.

## Detection
Find repeated field groups and verify that they represent the same domain concept and change together.

## Remediation
Introduce a named record or value object with appropriate validation.

## Exceptions
Coincidentally similar fields with independent semantics should remain separate.
