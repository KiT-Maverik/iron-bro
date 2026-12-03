---
id: DDIA-013
name: 'Single Hot Entity Defeats Hash-Based Shard Distribution'
summary: 'A highly active entity remains assigned to one shard because hashing the entity key cannot distribute requests that share the same value.'
source: ai
basis: literature-derived
categories: ['database', 'performance', 'data-engineering']
supportingPublications:
    - title: 'Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 6 — Skewed workloads and relieving hot spots, printed pp. 196–197'
      link: 'https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/'
reporter: null
---

# Single Hot Entity Defeats Hash-Based Shard Distribution

## Problem

The system distributes many different entity keys by hashing but processes all read/write work for a disproportionately active entity through one logical key. Hashing distributes key identities, not activity for a single identity.

## Consequences

- A single key/partition remains saturated while most nodes have spare capacity.
- High-volume counters, activity feeds or popular-entity operations become serial bottlenecks.

## Detection

- Identify per-key traffic skew and the partition/ownership key; observe whether one entity drives a dominant share of the saturated shard's operations.
- Check whether sharded counters, read replicas, caches, per-entity admission or aggregation already spread the affected work. Inspect cost of merging distributed values and required atomicity.
- Do not infer a hotspot from high follower count or an unusual entity alone; confirm the required operational load.

## Remediation

- Where commutative updates and consistency requirements permit, partition a hot entity into bounded subkeys and aggregate on reads or asynchronously.
- For read-heavy use, consider safe caching/replication; for strict single-record invariants, choose rate limiting, queueing or an appropriate coordinated write path rather than unsafe sharding.

## Exceptions

- Strictly serialized state transitions may intentionally have one authority; splitting them can violate invariants.
- If traffic per logical key is comfortably within capacity, extra key salting is wasted complexity.

## Supporting publications

- [Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 6 — Skewed workloads and relieving hot spots, printed pp. 196–197](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/) — Section and pages refer to the supplied 2016 early release rather than the 2017 final edition.
