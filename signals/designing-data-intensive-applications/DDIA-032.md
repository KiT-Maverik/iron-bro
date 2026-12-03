---
id: DDIA-032
name: 'Stream Checkpoint Advances Input Position Without Recoverable Operator State'
summary: 'A stateful consumer records a newer input offset than its durable operator state, so a crash restarts after events whose effects are absent from recovered state.'
source: ai
basis: literature-derived
categories: ['data-engineering', 'reliability', 'backend']
supportingPublications:
    - title: 'Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 11 — Processing Streams; Fault tolerance; Microbatching and checkpointing; Atomic commit revisited; Rebuilding state after a failure, printed pp. 460–462'
      link: 'https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/'
reporter: null
---

# Stream Checkpoint Advances Input Position Without Recoverable Operator State

## Problem

A stateful stream operator tracks counters, join indexes, windows or derived aggregates locally. Its input offset or acknowledgement can be committed independently from the state snapshot or change log needed for recovery. If a crash happens after the offset advances but before state is durable, the restarted operator skips records that were consumed yet never incorporated into recovered state.

## Consequences

- Recovered window totals, joins and materialized views omit data with no visible duplicate-delivery indication.
- The system can claim successful processing even though its checkpoint state cannot reproduce the acknowledged input prefix.

## Detection

- Trace the transaction/checkpoint barrier covering input offsets, operator state and state-store changelog. Examine restart offset resolution and snapshot durability.
- Inject a crash between state mutation, durable checkpoint write and offset commit; compare recovered operator state with a clean replay of the acknowledged event prefix.
- Do not conflate this with BE-009's duplicated **external side effect** or DDIA-027's missing **source log**. Determine whether framework-managed atomic checkpointing already ties state and offsets together.

## Remediation

- Commit input position and recoverable operator state as one coordinated checkpoint or equivalent state-store transaction; ensure offsets cannot outrun durable state.
- Where reprocessing is intentional, move offsets conservatively and use idempotent state updates with deterministic replay; test failover and rebalance recovery.

## Exceptions

- Stateless consumers with no required local derived state need no state snapshot.
- A stream framework that atomically checkpoints state and source offsets can already guarantee the needed recovery semantics.

## Supporting publications

- [Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 11 — Processing Streams; Fault tolerance; Microbatching and checkpointing; Atomic commit revisited; Rebuilding state after a failure, printed pp. 460–462](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/) — chapter section and page numbers refer to the supplied 2016 early-release PDF, not the final 2017 edition.
