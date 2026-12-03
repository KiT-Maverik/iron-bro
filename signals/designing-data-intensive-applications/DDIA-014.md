---
id: DDIA-014
name: 'Shard Routing Uses Hash Modulo Mutable Node Count'
summary: 'Client or service computes key placement as hash(key) modulo the current number of storage nodes, creating large data movement whenever membership changes.'
source: ai
basis: literature-derived
categories: ['database', 'architecture', 'performance']
supportingPublications:
    - title: 'Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 6 — Rebalancing partitions; How not to do it: hash mod N, printed pp. 201–202'
      link: 'https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/'
reporter: null
---

# Shard Routing Uses Hash Modulo Mutable Node Count

## Problem

A routing strategy directly binds the partition of each persistent key to the count of currently available nodes via hash(key) % N. Adding or removing a node remaps a large fraction of existing keys, rather than moving a bounded share through a stable logical partition map.

## Consequences

- Routine scaling and failover can require widespread data copying, load spikes and cache misses.
- Misaligned routing and data movement may result in unavailable or mistakenly missing records during membership changes.

## Detection

- Find shard routers, client SDK overrides and migration scripts that derive physical placement from a changing node count.
- Simulate a membership change and compute the fraction of existing keys whose assigned owner changes; inspect the actual data-transfer and routing protocol.
- Check whether modulo is applied to a fixed count of _logical_ buckets rather than a changing number of physical nodes; that is not the same issue.

## Remediation

- Use a stable set of logical partitions assigned to nodes, consistent hashing or a database-managed partition map with bounded relocation.
- Update routing atomically or with safe redirects while moving data; verify key availability during node additions and removals.

## Exceptions

- A fixed cluster with no planned rebalancing and a deliberately rebuilt dataset may tolerate such an assignment.
- Modulo across stable virtual partitions can be valid when only bucket-to-node placement changes.

## Supporting publications

- [Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 6 — Rebalancing partitions; How not to do it: hash mod N, printed pp. 201–202](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/) — Section and pages refer to the supplied 2016 early release rather than the 2017 final edition.
