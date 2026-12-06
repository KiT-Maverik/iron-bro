---
id: APSD-009
name: 'Public API Omits Consequential Behavioral Semantics'
summary: 'An exposed operation leaves behavior necessary for correct use unspecified by its signature, types or discoverable interface contract.'
source: ai
basis: literature-derived
categories: ['api', 'architecture', 'documentation', 'code-quality']
architectureStyles: ['agnostic']
languages: ['agnostic']
frameworks: ['agnostic']
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 32 §32.5 pp. 806–809 — describe public routine side effects and limitations'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
    - title: 'John K. Ousterhout, A Philosophy of Software Design (1st ed., 2018), Ch. 12, Section 12.1; Ch. 13, Sections 13.3 and 13.5; Ch. 18, Section 18.2'
      link: https://web.stanford.edu/~ouster/cgi-bin/book.php
reporter: null
---

# Public API Omits Consequential Behavioral Semantics

## Problem

A public method, data type or service operation has behavioral semantics that callers must understand, but its exposed contract does not specify them and they cannot be established safely from types or conventional language semantics. Examples include whether a range's end is inclusive, what an omitted key or `null` result means, ownership of returned memory, units of a value, observable side effects, concurrency guarantees, and exceptional or partial results. Callers are forced to read implementation details or guess at behavior that should be part of the abstraction.

## Consequences

- Different callers can make incompatible assumptions while compiling successfully against the same interface.
- Implementation refactors or alternate implementations can silently change externally observable behavior.
- Agents and maintainers must inspect internals or reconstruct past intent to use the abstraction correctly; contract tests may omit consequential cases.

## Detection

1. Identify a supported externally consumed operation or data shape and the relevant callers, not every private helper.
2. List the behavioral facts callers need to invoke it safely: argument domains and relationships, units, ordering, lifetime/ownership, side effects, normal and exceptional outcomes, and important blocking or concurrency behavior.
3. Check whether those facts are already clear from enforced types, canonical schemas, language/SDK conventions, nearby interface documentation or directly discoverable contract tests.
4. Find at least one consequential unresolved ambiguity, then follow representative uses to show plausible incompatible interpretations, error-prone assumptions or change risk. For instance, is an `end` index excluded or included? Does a `getNext()` null mean completion or failure? An agent should not invent a missing contract based only on a short signature.
5. Report the missing _consumer-required_ semantics rather than proposing boilerplate comments for every field or method.

**Boundary:** DO-002 covers important contracts already documented but hard to discover; CX-003 covers confirmed knowledge not durably recorded; CC-005 (in unmerged Clean Code PR #31) concerns an implementation that violates an actual public behavior expectation. This signal concerns an _unresolved observable contract_ and must not generate multiple findings for the same root cause.

**Event-driven contract check (Ousterhout, Chapter 18.2):** an event-handler interface may need to state the invocation trigger, execution context/thread, allowed repetition or reentrancy, and relevant lifetime/cancellation behavior when those facts affect callers. Trace event registration and dispatch, plus any constructor that starts long-lived background threads, to determine which consumer-observable semantics remain unstated. The book's transport-failure notifier and RaftClient examples illustrate potentially surprising invocation and process lifetime. An event loop is not inherently a defect; do not require internal scheduling details that are not part of the supported contract. For hidden _mandatory business work_ behind a listener, prefer the specific RG-DP-009 signal from the sibling design-pattern catalog.

## Remediation

Express the missing semantics at the narrowest authoritative interface point. Prefer type-level constraints, schema validation, domain-specific units, explicit result variants and checked invariants where practical; use concise documentation for behavior that types cannot convey. Specify edge cases, side effects, preconditions and caller-visible failures, but do not expose irrelevant algorithms. Add representative contract tests and verify all implementations and consumers against the clarified agreement. Avoid independently maintained copies.

## Exceptions

Private self-evident helpers, universally established language conventions and intentionally experimental interfaces may need no additional prose. Some contracts are already specified by linked protocols, normative schemas or enforced types. Performance, retry, allocation and other implementation details belong in a consumer contract only when externally promised or materially observable. A compact API without comments is not by itself a defect.
