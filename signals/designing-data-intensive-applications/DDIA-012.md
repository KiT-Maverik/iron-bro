---
id: DDIA-012
name: 'Monotonic Partition Key Concentrates Current Writes'
summary: 'Range-partitioned storage uses a steadily increasing leading key so current writes concentrate on one active partition while other partitions are mostly idle.'
source: ai
basis: literature-derived
categories: ['database', 'performance', 'data-engineering']
supportingPublications:
    - title: 'Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 6 — Partitioning by key range, printed pp. 193–195'
      link: 'https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/'
reporter: null
---

# Monotonic Partition Key Concentrates Current Writes

## Problem

Records are sharded by the leading portion of an increasing timestamp, sequence or otherwise monotonic key. When most writes concern the newest range, the active partition receives substantially more demand than the rest; adding nodes does not spread those writes.

## Consequences

- One shard throttles ingestion while nominal cluster capacity remains underused.
- Hotspot-driven tail latency and scaling expenses grow despite apparently balanced total data volume.

## Detection

- Inspect shard/key definitions and write distribution: does the leading partition field increase with ingestion time while most inserts target the newest range?
- Compare per-partition write rates and resource saturation under representative traffic; demonstrate that the hot partition, rather than the whole cluster, is the bottleneck.
- Distinguish write locality from a defect: an ordered range index may be a deliberate trade-off to support required efficient range scans.

## Remediation

- Use a more distributed leading component such as tenant/sensor/producer or a suitable hash prefix when the access pattern allows it.
- Preserve required range-query access through secondary indexes or bounded parallel reads; measure write spread and read amplification after migration.

## Exceptions

- Small workloads, bounded current-range traffic and deliberate time-ordered storage may justify monotonic leading keys.
- Sharding frameworks that automatically split and relocate the active range sufficiently may already meet the workload.

## Supporting publications

- [Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 6 — Partitioning by key range, printed pp. 193–195](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/) — Section and pages refer to the supplied 2016 early release rather than the 2017 final edition.
