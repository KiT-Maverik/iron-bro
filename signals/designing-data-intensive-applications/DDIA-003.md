---
id: DDIA-003
name: 'Mutable Document Aggregate Causes Disproportionate Data Access'
summary: 'A frequently used document embeds a large mutable collection so small field reads or updates require disproportionate payload transfer, decoding or rewrite work.'
source: ai
basis: literature-derived
categories: ['database', 'performance', 'architecture']
supportingPublications:
    - title: 'Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 2 — Relational vs. document databases today; Data locality for queries, printed pp. 38–41'
      link: 'https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/'
reporter: null
---

# Mutable Document Aggregate Causes Disproportionate Data Access

## Problem

An application models an ever-growing collection of independently accessed or updated child items inside one persisted document. Its hot operations routinely need a small subset, yet the effective database/client access path repeatedly loads or rewrites the aggregate; the expected locality benefit of document storage does not match the actual access pattern.

## Consequences

- Hot paths incur avoidable network transfer, serialization, memory pressure or storage-write amplification.
- Contention and retries can increase when unrelated updates target a single large document.

## Detection

- Identify aggregate/document schemas, typical sizes and growth bounds; inspect projection usage, partial-update APIs and underlying storage semantics before assuming a full rewrite.
- Trace real reads and writes: do individual children have independent query/update lifecycles, and does a narrow operation decode, transfer or rewrite the whole aggregate?
- Check query plans, payload sizes or profiling evidence where available. Document-like trees commonly loaded as a whole are appropriate, and modern databases can support efficient indexed projections and partial mutation.

## Remediation

- Align aggregate boundaries with actual access/update units; consider child records, references, bounded subdocuments, projections or specialized indexes when the workload justifies them.
- Use supported field-level operations rather than application-side read-modify-write of entire documents; benchmark costs and preserve required atomicity during any split.

## Exceptions

- A bounded, mostly immutable document consumed as a whole can be ideal.
- Database-native partial updates, compression and efficient projection may eliminate the suspected cost; large JSON size alone is insufficient evidence.

## Supporting publications

- [Martin Kleppmann, _Designing Data-Intensive Applications_, Sixth Early Release (July 2016), Ch. 2 — Relational vs. document databases today; Data locality for queries, printed pp. 38–41](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/). Page labels refer to the supplied early-release PDF rather than the final 2017 edition.
