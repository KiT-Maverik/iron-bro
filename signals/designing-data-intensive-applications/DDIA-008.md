---
id: DDIA-008
name: 'Quorum Read-Write Settings Mistaken for Linearizable Reads'
summary: 'A correctness-sensitive code path assumes a simple replica quorum formula guarantees latest-value reads even though the datastore may return stale values under failover or concurrency.'
source: ai
basis: literature-derived
categories: ['database', 'reliability', 'architecture']
supportingPublications:
    - title: 'Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 9 — Implementing linearizable systems; limitations of leaderless quorums, printed pp. 323–326'
      link: 'https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/'
    - title: 'Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 5 — Leaderless replication; Quorums for reading and writing; Limitations of quorum consistency; Sloppy quorums, printed pp. 173–177'
      link: 'https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/'
reporter: null
---

# Quorum Read-Write Settings Mistaken for Linearizable Reads

## Problem

An application relies on values of N, R and W (sometimes R + W > N) as proof that every acknowledged write will be immediately visible to all later readers. Real leaderless stores can use sloppy quorums, hinted handoff, delayed read repair, concurrent writes or other behaviors that do not meet a linearizability contract.

## Consequences

- Authorization, uniqueness or reservation decisions may run on stale data when they require a latest-value invariant.
- Incident analysis may misclassify valid eventual-consistency outcomes as impossible because the application assumes an unpromised guarantee.

## Detection

- Identify the precise business invariant and consistency guarantee required; inspect database/client settings for quorum type, per-request consistency, hinted handoff and conflict resolution.
- Consult version-specific datastore guarantees and test stale reads during node loss, concurrent writes and recovery; a quorum inequality is not conclusive evidence either of safety or of failure.
- Separate ordinary eventually consistent reads from correctness-critical decisions and verify existing transactional/conditional-write protections.

## Remediation

- Use an API/storage mode with documented linearizable or transactional semantics for the invariant, or redesign the workflow around conditional writes, durable coordination and explicit reconciliation.
- Document acceptable consistency/failure behaviors and test them under representative partitions/failures, not only steady state.

## Exceptions

- Eventual-consistency workloads that tolerate stale observations do not need linearizable read contracts.
- A datastore that _actually_ supplies the needed guarantee, with verified request settings and operations, need not be changed merely because it is replicated.

## Supporting publications

- [Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 9 — Implementing linearizable systems; limitations of leaderless quorums, printed pp. 323–326](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/) — The book revisits why quorum arithmetic and replication style do not by themselves establish a linearizable read contract.
- [Martin Kleppmann, _Designing Data-Intensive Applications_, Sixth Early Release (July 2016), Ch. 5 — Leaderless replication; Quorums for reading and writing; Limitations of quorum consistency; Sloppy quorums, printed pp. 173–177](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/). Page labels refer to the supplied early-release PDF rather than the final 2017 edition.
