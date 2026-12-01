---
id: RG-RT-011
name: "Redundant Conditional Structure"
summary: "Branches repeat the same outcome or statements without independently meaningful distinctions."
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
  - title: "Refactoring.Guru — Consolidate Conditional Expression"
    link: https://refactoring.guru/consolidate-conditional-expression
  - title: "Refactoring.Guru — Consolidate Duplicate Conditional Fragments"
    link: https://refactoring.guru/consolidate-duplicate-conditional-fragments
reporter: null
---

# Redundant Conditional Structure

## Problem
Multiple checks trigger the same result, or both arms of a conditional repeat an identical operation.

## Consequences
The control flow obscures common intent and modifications drift across branches.

## Detection
Compare branch side effects, evaluation order and the purpose of each condition; find actions that are semantically identical and safe to share.

## Remediation
Combine compatible guards into a named predicate or move the common operation before or after the branch, preserving short-circuit evaluation, exceptions and side effects.

## Exceptions
Separate checks may intentionally yield different diagnostics, auditing behavior or readability; do not combine merely because return values match.
