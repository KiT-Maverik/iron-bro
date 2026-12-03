---
id: DDIA-028
name: 'Event-Sourced History Is Compacted as Replaceable State'
summary: 'An event-sourced ledger or projection rebuild drops earlier domain events as if later events represented full replacement values, losing history needed to reconstruct valid state.'
source: ai
basis: literature-derived
categories: ['data-engineering', 'database', 'reliability']
supportingPublications:
    - title: 'Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 11 — Databases and streams; Event sourcing; Deriving current state from the event log, printed pp. 442–444'
      link: 'https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/'
reporter: null
---

# Event-Sourced History Is Compacted as Replaceable State

## Problem

An event-sourced domain models operations as immutable events such as credits, debits, purchases or cancellations. A cleanup job uses last-value-per-key compaction or truncation appropriate for CDC state snapshots without demonstrating that the discarded events are semantically subsumed. Replaying the retained sequence then cannot reproduce all necessary outcomes, even if a cached current projection appears correct today.

## Consequences

- Restored projections, audits or newly introduced read models miss intermediate domain facts and may compute incorrect derived state.
- Migration and replay become dependent on an unversioned projection cache instead of the declared authoritative event history.

## Detection

- Identify whether stored records are full-state CDC updates or semantic domain events; inspect retention policies, compaction keys, snapshots and projection rebuild code.
- Replay a multi-event sequence (e.g., increment followed by decrement, reservation followed by cancellation) after the proposed compaction and compare all required aggregates and audit history.
- Verify whether a complete, versioned snapshot plus retained subsequent events satisfies every required recovery/query contract; the mere existence of compaction is not proof of lost information.

## Remediation

- Retain immutable domain history where required, or maintain deliberate, verified projection snapshots with replay boundaries and an explicit archival/retention policy that matches audit obligations.
- Test full and snapshot-based reconstruction with mixed event versions and independent read models before pruning any events.

## Exceptions

- A true CDC topic of full replacement records may safely compact to the newest value per key.
- A domain with explicitly bounded historical needs may intentionally discard old events once a validated snapshot/archive and legal retention policy permit it.

## Supporting publications

- [Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 11 — Databases and streams; Event sourcing; Deriving current state from the event log, printed pp. 442–444](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/) — chapter section and page numbers refer to the supplied 2016 early-release PDF, not the final 2017 edition.
