---
id: APSD-008
name: 'Shared Context Object Becomes an Ambient Dependency Hub'
summary: 'A broadly accessible mutable context accumulates unrelated state and creates nonobvious coupling.'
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
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 13, §13.3, pp. 335–343 — global data and indiscriminate all-purpose context objects; Ch. 24 §24.2 p. 568 — excessive global data'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
    - title: 'John K. Ousterhout, A Philosophy of Software Design (1st ed., 2018), Chapter 7, Section 7.5'
      link: https://web.stanford.edu/~ouster/cgi-bin/book.php
reporter: null
---

# Shared Context Object Becomes an Ambient Dependency Hub

## Problem

An application or request context grows into an unstructured shared container of configuration, mutable subsystem state, counters and services. Consumers reach into unrelated fields rather than naming the narrow capabilities they actually depend on. A context originally intended to eliminate pass-through arguments becomes an ambient service locator with unclear ownership and lifetime.

## Consequences

- Changing one context field may affect distant, poorly discoverable consumers.
- Shared mutations create order-dependent tests, multi-instance interference or thread-safety problems.
- A small component may require a large context and unrelated facilities to initialize and test.

## Detection

1. Map the context object's fields to actual subsystem owners, readers, writers and lifecycle: process, application instance, request or task.
2. Check for arbitrary subsystem access, mutable shared fields, nested service reach-through and consumers that cannot be constructed with minimal relevant dependencies.
3. Establish an actual coupling or isolation risk through representative changes, concurrent execution or tests; **field count alone is not evidence**.
4. Distinguish well-scoped immutable context data or deliberate dependency composition from a global, unbounded service locator.

APSD-006 concerns _explicit_ parameters traveling through uninterested intermediaries; this signal concerns the _ambient-state problem_ that can arise from replacing them with a giant shared context. CC-048 covers the narrower global provider-switching failure.

## Remediation

Define cohesive context capabilities and lifetimes; inject narrow typed dependencies where needed. Prefer immutable instance/request configuration and owner-controlled mutations. Protect multi-instance isolation and concurrency with tests. Do not solve the problem with multiple trivial wrappers around the same catch-all store.

## Exceptions

A properly bounded application context can manage resource lifetimes and shared services safely. Framework request contexts and immutable configuration carriers may be the most transparent solution, especially when avoiding hidden global variables or excessive method forwarding.
