---
id: APSD-010
name: 'Implementation Mechanics Presented as a Public API Contract'
summary: 'Public interface documentation describes private execution mechanics as if clients need or may depend on them, obscuring the actual stable abstraction.'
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
    - title: 'John K. Ousterhout, A Philosophy of Software Design (1st ed., 2018), Ch. 13, Section 13.5'
      link: https://web.stanford.edu/~ouster/cgi-bin/book.php
reporter: null
---

# Implementation Mechanics Presented as a Public API Contract

## Problem

Documentation presented to consumers as a class or method contract is dominated by private implementation facts—internal RPC names, queue sizes, storage representations, thread scheduling details or low-level helper calls—that users neither need nor should rely on. Meanwhile, meaningful external behavior is hidden among those details or absent. This conflates a stable interface promise with incidental implementation choices.

## Consequences

- Consumers may depend on accidental mechanics, making valid implementation changes seem like API breakages.
- API documentation becomes harder to scan for real guarantees, preconditions and failure behavior.
- Routine internal refactoring leaves public comments stale even when the observable contract is unchanged.

## Detection

1. Select a _publicly consumed_ API and read the interface documentation without first interpreting the method body.
2. Separate caller-observable guarantees from private mechanism descriptions. Look for private RPC identities, internal constants, data structures, parallelism controls or implementation call graphs in interface comments.
3. Check actual consumers and stable requirements. Confirm the named mechanics are **not** needed to use the API or to understand promised performance, threading, resource usage or failure characteristics.
4. Verify a concrete maintenance or consumer-interpretation cost: misleading dependency, missing usable contract, or outdated documentation after a legitimate internal change. Do not report merely because a technical term appears in Javadoc.
5. Determine whether the documentation can describe the abstraction in caller terms while retaining implementation notes locally.

**Boundary:** DO-001 addresses content that merely repeats obvious code or generic filler. APSD-009 addresses consequential externally visible semantics that are _missing_. APSD-001 concerns a shallow interface whose abstraction itself is weak. This signal specifically diagnoses **private implementation details incorrectly presented as consumer-level documentation**; avoid duplicate reports for one flawed interface.

## Remediation

Rewrite the public contract to state the purpose of the abstraction, caller-visible behavior and supported guarantees. Move useful internal algorithm, RPC, scheduling or data-structure explanation next to its implementation or its canonical design note. Document operational properties such as blocking, latency limits or concurrency _when clients actually rely on them_, without unnecessarily freezing the implementation mechanism. Preserve references to a single authoritative cross-module design decision.

## Exceptions

Low-level libraries, protocol adapters, debugging APIs and performance-sensitive components may intentionally guarantee storage format, concurrency, allocation or transport semantics. A developer-oriented implementation guide can legitimately explain mechanisms if it is clearly separated from the public interface contract. A detailed comment is appropriate when the external behavior is genuinely complex, not automatically a sign of bad documentation.
