---
id: RG-DP-009
name: "Implicit Event-Driven Coupling"
summary: "Business behavior depends on hidden listener order, delivery timing or side effects of loosely documented events."
source: ai
basis: literature-derived
categories: ["architecture", "reliability", "code-quality"]
architectureStyles: ["agnostic"]
languages: ["agnostic"]
frameworks: ["agnostic"]
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
  - title: "Refactoring.Guru — Observer"
    link: https://refactoring.guru/design-patterns/observer
reporter: null
---

# Implicit Event-Driven Coupling

## Problem
A core business operation emits an event and assumes one or more observers will synchronously complete required state changes, yet the dependency is absent from the operation's contract. For example, `createOrder()` returns success while inventory reservation happens only if a separately registered listener runs. Events are not inherently wrong; the problem is making required consistency contingent on invisible listener wiring or ordering.

## Consequences
Unregistered or failed listeners leave partial business state, debugging crosses hidden call graphs and tests pass or fail depending on subscription setup. Delivery retries can duplicate effects; synchronous callbacks may reenter partially initialized objects.

## Detection
Trace event publishers, listeners, registration and delivery semantics. Identify any invariant whose correctness depends on a listener being registered, running in a specific order or finishing before a transaction completes. Compare the operation's promised completion point with actual delivery guarantees: an accepted/pending result under documented eventual consistency is not a false success. Simulate listener failure, duplication, delayed delivery and absent registration, then observe whether the documented operation contract is violated. Check for durable event storage, retries, idempotent handlers and an observable failed/pending state before treating asynchronous delivery as hidden coupling. Distinguish deliberate eventual consistency and side-effect notifications from undisclosed mandatory work.

## Remediation
Keep critical invariant-preserving steps in an explicit transactional workflow, or model asynchronous processing as a reliable contract with outbox, durable delivery, idempotency and observable failure states where justified. An outbox alone does not guarantee that a handler executes exactly once; design for duplicate delivery and recovery. Document event ownership, ordering and retry semantics; isolate notifications from required domain transitions. Use an explicit service call when observer indirection hides a must-run dependency. Verify failure and reentrancy tests.

## Exceptions
Telemetry, optional UI updates and genuinely decoupled domain events may appropriately use best-effort or asynchronous observers. A carefully defined eventually consistent workflow can be correct when its state and failure-handling guarantees are explicit.
