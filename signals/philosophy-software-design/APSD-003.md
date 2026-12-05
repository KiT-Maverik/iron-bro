---
id: APSD-003
name: 'Mutable Internal Representation Escapes Its Owner'
summary: 'A module returns or shares its mutable internal data structure, enabling consumers to depend on or bypass its representation and invariants.'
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
    - title: 'Dan Bergh Johnsson et al., Secure by Design (2019), Ch. 3 §3.2; Ch. 4 §4.1; Ch. 6 §6.3; Ch. 7 §7.1'
      link: 'https://www.manning.com/books/secure-by-design'
    - title: 'John K. Ousterhout, A Philosophy of Software Design (1st ed., 2018), Ch. 5, Sections 5.1-5.2 and 5.6'
      link: https://web.stanford.edu/~ouster/cgi-bin/book.php
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 6, §§6.1–6.2, pp. 127–129, 139–140 — exposed mutable representation'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
reporter: null
---

# Mutable Internal Representation Escapes Its Owner

## Problem

An API exposes a live mutable reference to data the module owns—for example, a parameter map that clients can modify—when consumers need only supported domain operations. Callers become coupled to internal storage choices and may mutate state without applying the module's validation, bookkeeping or lifecycle rules.

## Consequences

- An internal representation change forces changes to callers whose intended behavior did not change.
- External mutation can violate invariants, invalidate caches or make later behavior depend on unexpected state changes.
- Ownership and responsibility for state transitions become difficult to determine.

## Detection

**Collection and alias integrity (Secure by Design, Chapter 6):** Check getters that return a live list, mutable nested item, shared Date/Address object or iterator whose operations can add, remove or mutate items without aggregate validation. A read-only collection wrapper may still expose mutable elements, while a copy of the outer list need not be a deep snapshot. Verify the actual path by which callers can violate ownership or invariants; copying every object unconditionally can be wasteful.

1. Trace return values, getters, publicly reachable fields and nested objects to their backing storage. A nominally immutable value object may still hold a mutable nested list, map or entity reference; verify whether callers can modify state transitively and whether those changes bypass the owning aggregate's invariants. Determine whether the exported value aliases mutable internal state or is an immutable snapshot, copy or intentionally shared domain object.
2. Inspect consumer operations for dependence on the concrete container (such as Map access semantics) and for direct mutation that bypasses the owning module's operations.
3. Establish the module's ownership contract and any invariant, representation-change or state-integrity risk. A getter returning a collection is **not** by itself a defect.
4. Confirm an appropriate narrower interface is practical: a specific query, command, read-only view or deliberate stable data-transfer shape.

Distinguish from AR-017 (uncontrolled export surface), RG-CS-020 (broad intimacy with another module's internals), and CC-031 (third-party API detail leakage). Here the particular failure is escaping **owner-controlled mutable representation**.

## Remediation

Expose purpose-specific read/write operations that enforce invariants, or return defensive copies, _deeply_ immutable snapshots or explicitly read-only stable views where suitable. When enforcing domain value immutability, consider nested objects and ownership rules, not just the top-level field's reassignment capability. Hide representation details that callers do not need, while preserving necessary bulk access and performance guarantees. Review migration of existing consumers and test identity, mutation, and snapshot semantics.

## Exceptions

A performance-sensitive zero-copy API, explicit ownership transfer, shared-memory protocol, ORM aggregate or internal trusted subsystem may intentionally expose mutable objects. Such APIs require a clear and enforceable ownership/lifetime contract; adding copies or per-element accessors without a concrete hazard can be wasteful.
