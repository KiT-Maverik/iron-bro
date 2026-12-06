---
id: RG-RT-019
name: 'Mutable Fields With Invariant Lifecycles'
summary: 'An object exposes reassignment of values that its domain contract requires to stay fixed after initialization.'
source: ai
categories: ['code-quality', 'api']
architectureStyles: ['agnostic']
languages: ['agnostic']
frameworks: ['agnostic']
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 24 §24.3 p. 576 — remove setters for creation-time invariants'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
    - title: 'Refactoring.Guru — Remove Setting Method'
      link: https://refactoring.guru/remove-setting-method
reporter: null
---

# Mutable Fields With Invariant Lifecycles

## Problem

A setter or public mutable field lets clients change an identity, creation-time policy or other value that is intended to be established once. For example, updating an entity identifier after it has been used as a map key can invalidate lookups and references. The issue is an unenforced lifecycle invariant, not the mere presence of setters.

## Consequences

Objects can enter states that their owner never planned to support; indexes, hash-based collections, authorization decisions and cached calculations can become stale. Consumers must defensively recheck values assumed stable.

## Detection

Trace construction, setters and all legitimate post-construction writes. Establish an actual immutable-after-creation rule from domain requirements or invariants, then identify a code path that can violate it. Check deserialization, ORM hydration, tests and builder usage before treating a setter as unnecessary. Distinguish intentional editable business properties from identifiers and versioned configuration.

## Remediation

Apply **Remove Setting Method** only after moving required initialization into a constructor, factory or controlled creation path. Restrict field visibility, expose immutable views where appropriate, and ensure persisted or hydrated objects can still be reconstructed. If a value must change, model the transition explicitly and update dependent indexes or caches atomically. Test construction, attempted mutation and persistence round-trips.

## Exceptions

ORMs, serializers and framework lifecycle hooks may require restricted internal setters; these can remain nonpublic or scoped to infrastructure. Some domain values are intentionally mutable, and needless immutability can complicate real workflows.
