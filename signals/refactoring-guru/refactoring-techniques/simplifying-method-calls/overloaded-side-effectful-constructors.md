---
id: RG-RT-020
name: 'Overloaded Side-Effectful Constructors'
summary: 'Object construction performs opaque workflows or branching that belong in explicit creation operations.'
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
    - title: 'Refactoring.Guru — Replace Constructor with Factory Method'
      link: https://refactoring.guru/replace-constructor-with-factory-method
reporter: null
---

# Overloaded Side-Effectful Constructors

## Problem

A constructor does far more than establish a valid instance: it invokes remote services, performs lengthy calculations, selects among incompatible creation modes or publishes domain events before a caller can manage errors or dependencies. Multiple boolean constructor options may encode several distinct creation scenarios. The smell is surprising construction semantics, not constructor length alone.

## Consequences

Creation is hard to test or mock separately from integration behavior, failures occur before consumers have a usable object, and call sites cannot tell which side effects or invariants are involved. Inheritance and serialization paths may unexpectedly repeat work.

## Detection

Follow the constructor and its delegated calls, counting external I/O, state mutations, conditional workflows and modes selected by flags. Determine which work is indispensable for every valid instance and which is an optional creation policy. Inspect call sites for repeated knowledge of construction details. A cohesive constructor with deterministic validation and setup is not a defect.

## Remediation

Apply **Replace Constructor with Factory Method** when named creation paths can make policy and failure behavior explicit. Move optional asynchronous or external work into the factory or a dedicated service, leaving instance invariants consistently established. Use distinct factory names for substantively different modes; keep simple constructors when they are clearer. Verify subclass initialization, failure rollback, caching, serialization and dependency injection usage.

## Exceptions

Factories that merely wrap a trivial constructor add indirection without value. Construction-time invariant validation or inexpensive deterministic initialization can remain in the constructor; framework or persistence contracts may mandate a particular constructor shape.
