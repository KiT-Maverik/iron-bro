---
id: RG-RT-001
name: "Unnecessary Method Indirection"
summary: "A tiny forwarding function adds navigation without expressing a useful intent or contract."
source: ai
categories: ["code-quality"]
architectureStyles: ["agnostic"]
languages: ["agnostic"]
frameworks: ["agnostic"]
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
  - title: "Refactoring.Guru — Inline Method"
    link: https://refactoring.guru/inline-method
reporter: null
---

# Unnecessary Method Indirection

## Problem
A helper adds another hop to a call chain but provides neither a useful semantic name nor behavior, encapsulation or compatibility. For example, a private `doWork()` that only invokes `performWork()` with identical arguments may force navigation without establishing any new contract. A one-line method is not inherently redundant.

## Consequences
Readers follow unnecessary indirection and changes require coordinated editing of trivial wrappers.

## Detection
Find trivial wrappers, then trace their callers, overrides, visibility and delegated implementation. Check whether the wrapper names a business step, protects API stability, enforces authorization, supports dependency substitution or is used as a framework hook. Report only when removing the hop has a concrete readability or maintenance benefit, not just because the body is short. Distinguish from **Middle Man** (RG-CS-023), which concerns a class dominated by pass-through delegation; one root cause merits one finding.

## Remediation
Use **Inline Method** selectively where the helper's name is no clearer than its implementation. Replace call sites, preserve receiver binding and evaluation order, and remove the method only after checking overrides, reflection, public consumers and stack/error behavior. Prefer retaining a concise, intent-revealing helper over expanding a complex caller.

## Exceptions
A tiny domain operation, adapter, interface implementation, security boundary, test seam or compatibility alias can be valuable precisely because its public contract is stable. Do not inline methods only to decrease function count.
