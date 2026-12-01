---
id: RG-RT-012
name: "Redundant Control Flags"
summary: "A mutable boolean only mirrors the fact that control flow should terminate or transition."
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
  - title: "Refactoring.Guru — Remove Control Flag"
    link: https://refactoring.guru/remove-control-flag
reporter: null
---

# Redundant Control Flags

## Problem
An artificial flag is set in branches and then checked to break, continue or return instead of expressing that intent directly.

## Consequences
Additional state complicates branch reasoning and can permit unintended paths.

## Detection
Trace writes and reads of a flag and determine whether it carries meaningful state beyond loop or function control.

## Remediation
Use a direct return, break, continue or a clear guard at the decisive point, and remove the flag when there is no further semantic use.

## Exceptions
Flags recording real state across iterations, async steps or public APIs are not merely control-flow artifacts.
