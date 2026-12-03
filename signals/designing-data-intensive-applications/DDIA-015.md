---
id: DDIA-015
name: 'Secondary-Index Query Fans Out Across All Shards Without a Workload Bound'
summary: 'A frequent selective query must contact every partition because its search attribute does not determine a target shard or indexed routing path.'
source: ai
basis: literature-derived
categories: ['database', 'performance', 'data-engineering']
supportingPublications:
    - title: 'Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 6 — Partitioning and secondary indexes; Partitioning secondary indexes by document and by term, printed pp. 197–201'
      link: 'https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/'
reporter: null
---

# Secondary-Index Query Fans Out Across All Shards Without a Workload Bound

## Problem

Data are partitioned by primary key while a hot query filters by a different field. With only partition-local secondary indexes or no suitable global routing index, one logical lookup requires scatter/gather across the entire shard set. The cost grows with cluster size even when the result is small.

## Consequences

- Query fan-out, network overhead and slowest-shard latency increase as more nodes are added.
- Search capacity and tail latency scale poorly despite selective predicates.

## Detection

- Trace the exact query and partitioning key through query planner or gateway; determine how many shards are contacted for representative selective requests.
- Check local/global secondary-index availability, query frequency, result count, and whether the fan-out is intentional for full-cluster analytics.
- Do not flag a legitimately broad distributed query or assume all local indexes are a defect; establish unreasonable fan-out under a required workload.

## Remediation

- Introduce an appropriately partitioned global/term index, materialized lookup, alternate access path or query routing strategy if justified.
- Maintain secondary indexes consistently with primary writes, and measure added write cost, staleness and read fan-out.

## Exceptions

- Low-frequency administrative searches and broad analytics may reasonably query all partitions.
- A database may efficiently coordinate bounded scatter/gather for the actual workload; shard count alone does not prove harm.

## Supporting publications

- [Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 6 — Partitioning and secondary indexes; Partitioning secondary indexes by document and by term, printed pp. 197–201](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/) — Section and pages refer to the supplied 2016 early release rather than the 2017 final edition.
