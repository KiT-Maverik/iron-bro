---
id: DDIA-020
name: 'Causal Event Order Is Inferred from Unsynchronized Host Clocks'
summary: 'Distributed processes use timestamps from independent wall clocks to establish business-causal ordering, even though later events can carry smaller timestamps.'
source: ai
basis: literature-derived
categories: ['reliability', 'data-engineering', 'backend']
supportingPublications:
    - title: 'Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 8 — Relying on synchronized clocks; Timestamps for ordering events, printed pp. 282–285; Ch. 9 — Ordering and causality, printed pp. 329–334'
      link: 'https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/'
reporter: null
---

# Causal Event Order Is Inferred from Unsynchronized Host Clocks

## Problem

An event or version generated on one host is assumed to be causally newer than another event solely because its wall-clock timestamp is greater. Independent clock offsets, corrections and network delays can reverse the timestamp order of operations that are known to depend on one another.

## Consequences

- Downstream consumers may discard a causally later business transition or apply an earlier state last.
- Causal dependencies, audit order and conflict resolution may diverge silently across nodes.

## Detection

- Trace the source of order/version identifiers through event publication, reducers and conflict-resolution rules; identify whether correctness depends on ordering across independent clock domains.
- Construct two causally dependent operations on nodes with small opposite clock offsets; verify whether the later operation is misclassified as older.
- Distinguish this from DDIA-007 (lossy LWW merge of _concurrent values_) and BE-010 (an older event applied late). Report only one finding when the same concrete failure is entirely explained by one cause.

## Remediation

- Use durable per-entity sequence/version numbers, a causality-aware clock, ordered log positions or appropriate coordination for operations whose ordering must be preserved.
- Reserve wall-clock timestamps for display/approximate ordering unless a documented external bounded-clock protocol guarantees sufficient safety.

## Exceptions

- Approximate chronological sorting of logs or feeds may deliberately tolerate skew.
- An authoritative sequencer or proven clock-uncertainty protocol may meet the required ordering guarantee.

## Supporting publications

- [Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 8 — Relying on synchronized clocks; Timestamps for ordering events, printed pp. 282–285; Ch. 9 — Ordering and causality, printed pp. 329–334](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/) — Section and pages refer to the supplied 2016 early release rather than the 2017 final edition.
