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
Use a focused adapter, supported extension, upstream contribution or suitable alternative after assessing cost.

## Exceptions
A small isolated workaround may be preferable to switching a stable dependency.
