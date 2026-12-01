---
id: RG-CS-021
name: "Incomplete Library Class"
summary: "Missing library capabilities lead to repeated fragile extensions or workarounds."
source: ai
categories: ["dependencies"]
architectureStyles: ["agnostic"]
languages: []
frameworks: []
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
  - title: "Refactoring.Guru — Incomplete Library Class"
    link: https://refactoring.guru/smells/incomplete-library-class
  - title: "Refactoring.Guru — Introduce Foreign Method"
    link: https://refactoring.guru/introduce-foreign-method
  - title: "Refactoring.Guru — Introduce Local Extension"
    link: https://refactoring.guru/introduce-local-extension
reporter: null
---

# Incomplete Library Class

## Problem
Consumers independently patch or compensate for an external dependency's unsupported behavior.

## Consequences
Upgrades become risky and workarounds drift.

## Detection
Identify repeated workarounds and verify supported library APIs, versions and extension mechanisms.

## Remediation
Where a dependency lacks a small capability, place the missing operation in one clearly named local helper with explicit inputs instead of patching the vendor type. For several related capabilities, create a focused adapter or wrapper that delegates to the dependency; contain version assumptions and test the integration.

## Exceptions
A small isolated workaround may be preferable to switching a stable dependency.
