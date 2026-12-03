---
id: APSD-006
name: 'Incidental Parameters Propagated Through Uninterested Layers'
summary: 'A value travels through intermediate method signatures that neither use it nor own its contract.'
source: ai
basis: literature-derived
categories: ['architecture', 'code-quality']
architectureStyles: ['agnostic']
languages: ['agnostic']
frameworks: ['agnostic']
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
    - title: 'John K. Ousterhout, A Philosophy of Software Design (1st ed., 2018), Chapter 7, Section 7.5'
      link: https://web.stanford.edu/~ouster/cgi-bin/book.php
reporter: null
---

# Incidental Parameters Propagated Through Uninterested Layers

## Problem

A configuration value, certificate reference, or other input is passed unchanged through several functions only to reach a distant operation. Intermediate methods do not inspect, transform, validate or meaningfully own it, yet expose the value in their own interfaces. Modifying or adding the input forces coordinated changes along the call chain.

## Consequences

- One low-level change causes widespread edits in unrelated signatures and callers.
- Intermediary interfaces force consumers to understand irrelevant concerns.
- Repeated forwarding introduces omission and miswiring risks.

## Detection

1. Trace an actual argument from its origin through each forwarding call to its final consumers.
2. Identify intermediaries that merely pass the value unchanged, and check whether they have real validation, authorization, logging or selection responsibility.
3. Verify that adding or changing the value would require edits across multiple unrelated boundaries.
4. Compare alternatives against lifetime, concurrent use, testing and security. Do not report merely because a parameter is common or travels through multiple levels.

Unlike RG-RT Hidden Call-Time Dependencies, which relies on _unseen ambient inputs_, this signal concerns _unnecessary explicit_ forwarding through uninterested layers. Do not confuse it with any long parameter list.

## Remediation

Where ownership is clear, provide the input at construction or the relevant operation boundary, or use a narrowly scoped immutable context attached to its actual request or instance. Move a concern closer to its true consumer where that improves separation. Keep security-sensitive context explicit at appropriate trust boundaries and test multi-instance behavior. Do not replace visible forwarding with an unbounded mutable global.

## Exceptions

Cancellation, authorization, transaction and request-scoped data may intentionally be threaded through a functional pipeline for auditability and correct lifecycle. Some dependency injection patterns deliberately expose otherwise unused parameters as part of a stable contract.
