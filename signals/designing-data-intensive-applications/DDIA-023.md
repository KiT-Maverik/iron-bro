---
id: DDIA-023
name: 'Replayed Dataflow Stage Uses Non-Deterministic External Inputs'
summary: 'A distributed recomputation task rereads mutable external state or uses uncontrolled randomness/time, so retrying the same logical input produces different intermediate results.'
source: ai
basis: literature-derived
categories: ['data-engineering', 'reliability', 'testing']
supportingPublications:
    - title: 'Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 11 — Processing Streams; Time-dependence of joins; Fault tolerance, printed pp. 459–462'
      link: 'https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/'
    - title: 'Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 10 — Beyond MapReduce; Materialization of intermediate state, printed pp. 407–411'
      link: 'https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/'
reporter: null
---

# Replayed Dataflow Stage Uses Non-Deterministic External Inputs

## Problem

A dataflow engine can retry or recompute a partition after a node failure. A stage that samples the clock, unordered iteration, unseeded randomness or a mutable remote database may generate a different result from the same source input, while downstream stages still contain results based on the prior attempt.

## Consequences

- Replayed partitions disagree with previously published or cached intermediate state, invalidating joins and aggregations.
- Fault recovery becomes dependent on implicit environment state, possibly requiring broad cascade restarts.

## Detection

- Identify framework retry/recomputation semantics and stage code that reads mutable remote services, wall time, random generators or nonstable ordering.
- Re-execute the exact same logical input/partition with altered external state or task schedule; compare output bytes and the downstream checkpoint/replay behavior.
- Do not assume nondeterminism is inherently invalid: some pipelines allow approximate outputs or use versioned checkpoints that isolate retries.

## Remediation

- Pin or snapshot external inputs per run, record stable dataset versions and use deterministic ordering and per-partition seeded randomness when required.
- Where deterministic replay is impossible, checkpoint/commit stage results with consistency boundaries that prevent mixing incompatible attempts.

## Exceptions

- Deliberate sampling, live streaming and speculative approximate workflows may accept nondeterministic output if their contract and replay policy account for it.
- Framework-managed exactly-once state snapshots may safely handle some nondeterminism without requiring identical recomputation.

## Supporting publications

- [Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 11 — Processing Streams; Time-dependence of joins; Fault tolerance, printed pp. 459–462](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/) — Replaying input streams with different cross-stream interleavings can change results unless the state-version and ordering policy is deterministic.
- [Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 10 — Beyond MapReduce; Materialization of intermediate state, printed pp. 407–411](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/) — Section and pages refer to the supplied 2016 early release rather than the 2017 final edition.
