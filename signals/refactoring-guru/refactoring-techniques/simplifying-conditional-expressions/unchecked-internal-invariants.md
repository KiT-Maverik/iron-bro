---
id: RG-RT-015
name: 'Unchecked Internal Invariants'
summary: 'Important internal assumptions are relied upon without a check at an appropriate trust boundary.'
source: ai
categories: ['reliability', 'code-quality']
architectureStyles: ['agnostic']
languages: ['agnostic']
frameworks: ['agnostic']
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 8, §8.2, pp. 189–193 — assert meaningful internal invariants; Ch. 12, §12.6, pp. 304–306; Ch. 15, §15.2, pp. 361–364 — unexpected enum/switch variants'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
    - title: 'Refactoring.Guru — Introduce Assertion'
      link: https://refactoring.guru/introduce-assertion
reporter: null
---

# Unchecked Internal Invariants

## Problem

Code relies on a critical internal relationship—for example, a state transition requiring an initialized identifier—without enforcing it at construction or the transition boundary. A realistic violation can then travel further as silently invalid state or a misleading error.

## Consequences

Unexpected internal states can spread far from the defect and become difficult to diagnose.

## Detection

State the exact invariant and where it is supposedly established. Trace entrypoints, deserialization, concurrent mutations and state transitions to identify a feasible path that can violate it; check whether types, validated constructors or database constraints already guarantee it. Report only if a concrete uncontrolled path or consequential diagnostic gap exists, not merely because an `assert` is absent.

## Remediation

Apply **Introduce Assertion** for genuine programmer-error invariants, or enforce them in constructors and transition methods. If violating the condition must be stopped in production, use a runtime check that cannot be disabled by build/runtime assertion settings and include useful failure context. Validate untrusted inputs explicitly with recoverable errors rather than assertions. Test the violating state and intended normal transitions.

## Exceptions

Redundant assertions increase noise when invariants are statically guaranteed or already validated at trusted boundaries. Some optimizations deliberately avoid repeated checks on hot paths after proving an invariant; preserve correct performance/security trade-offs.
