---
id: RG-RT-010
name: "Unexplained Domain Literals"
summary: "An unexplained literal hides a policy, unit or threshold that should have a clear name."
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
  - title: "Refactoring.Guru — Replace Magic Number with Symbolic Constant"
    link: https://refactoring.guru/replace-magic-number-with-symbolic-constant
reporter: null
---

# Unexplained Domain Literals

## Problem
Repeated numbers or strings encode meaningful constraints with no shared explanation or ownership.

## Consequences
Policy changes can miss call sites and reviewers may misread units or intent.

## Detection
Identify literals whose meaning depends on business rules or shared configuration; distinguish those from obvious neutral values and protocol-mandated constants.

## Remediation
Introduce a clearly named constant at the correct ownership boundary, document non-obvious units or rationale, and replace equivalent occurrences while preserving the value.

## Exceptions
Simple zero/one cases, mathematics, small localized expressions and directly specified protocol literals often remain clearer inline.
