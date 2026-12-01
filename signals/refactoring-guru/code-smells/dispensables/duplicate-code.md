---
id: RG-CS-014
name: "Duplicate Code"
summary: "Independent implementations encode the same rule and are expected to evolve together."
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
  - title: "Refactoring.Guru — Duplicate Code"
    link: https://refactoring.guru/smells/duplicate-code
reporter: null
---

# Duplicate Code

## Problem
A common policy is maintained in multiple places without a deliberate synchronization mechanism.

## Consequences
Fixes can be applied inconsistently and verification effort increases.

## Detection
Compare semantics and change drivers rather than textual similarity; establish whether divergence is undesirable.

## Remediation
Share the smallest cohesive rule or generate repeated representations from a canonical source.

## Exceptions
Independent concepts with similar syntax, explicit test cases and deliberate boundary duplication may be appropriate.
