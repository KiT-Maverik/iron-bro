---
id: APSD-007
name: 'Avoidable Special-Case State Proliferation'
summary: 'A redundant special-state representation forces repeated branches where normal operations could safely handle an equivalent neutral value.'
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
    - title: 'John K. Ousterhout, A Philosophy of Software Design (1st ed., 2018), Chapter 10, Section 10.9'
      link: https://web.stanford.edu/~ouster/cgi-bin/book.php
reporter: null
---

# Avoidable Special-Case State Proliferation

## Problem

A model distinguishes a special state that requires repeated checks despite having the same operational meaning as a normal neutral/empty representation. In the book's editor example, an extra `hasSelection` state creates repeated branches even though an empty range can represent no selected text and participate in ordinary copy/delete logic.

## Consequences

- Repeated special-case branches are easy to omit when a new operation is added.
- Flags and corresponding values can drift out of sync, complicating transitions and tests.
- A straightforward ordinary path becomes dispersed across multiple alternatives.

## Detection

1. Find several related methods branching on the same presence, empty, or special-state flag.
2. Determine from the **actual contract** whether that state is semantically equivalent to a neutral representation; do not infer equivalence from similar names.
3. Test whether ordinary operations already support, or can safely support, that neutral value without changing error visibility, security, persistence, user behavior or performance.
4. Report only when unifying representations removes a meaningful set of recurring branches without concealing a real distinction.

Distinct from AR-013 (defensive handling of invalid states): the state here may be valid, but unnecessarily represented as an exception to routine processing.

## Remediation

Choose a single canonical state representation whose invariants naturally include the neutral case. Normalize at the appropriate boundary; remove redundant flags and branches after confirming all state transitions. Add focused neutral, ordinary and error-path tests.

## Exceptions

Absent, null, empty, cancelled, unauthorized and failed states often have different domain semantics and must remain distinct. An identity representation is only appropriate when behavior and invariants genuinely match. Do not normalize real failures into success-shaped outcomes.
