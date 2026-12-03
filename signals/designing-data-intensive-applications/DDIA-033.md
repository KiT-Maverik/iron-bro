---
id: DDIA-033
name: 'Required Personal-Data Erasure Cannot Reach Immutable Event Copies'
summary: 'An event-driven system must erase specified personal data but stores accessible copies in append-only topics, snapshots or backups with no effective erasure or bounded-retention path.'
source: ai
basis: literature-derived
categories: ['security', 'data-engineering', 'reliability']
supportingPublications:
    - title: 'Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 11 — Databases and streams; State, streams, and immutability; Limits of immutability, printed pp. 447–448'
      link: 'https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/'
reporter: null
---

# Required Personal-Data Erasure Cannot Reach Immutable Event Copies

## Problem

A verified application retention or erasure requirement applies to personal or confidential fields that appear in immutable event logs, changelogs, compacted streams, materialized views or their backups. The architecture supports only appending a new deletion event or deleting the primary database row; older copies remain retrievable or replayable beyond the allowed scope.

## Consequences

- A deletion request or data-retention policy cannot be enforced across all recoverable copies.
- A later replay can reintroduce information that was removed from the application-facing state.

## Detection

- Establish the actual erasure/retention requirement and enumerate sensitive fields flowing into event payloads, topics, snapshots, replicas, exports and backups.
- Trace the deletion lifecycle through storage compaction, archive lifecycle, derived views and recovery/replay; check whether previous values remain accessible to actors covered by the requirement.
- Distinguish this from SE-023, which concerns **unnecessary sensitive data published in broad event payloads**. This signal applies even when the original sensitive event was justified but required erasure cannot be enforced.

## Remediation

- Minimize sensitive event content and keep erasable attributes in a separately governed store where feasible. Use documented deletion/retention controls for topics, snapshots, derived indexes, exports and backups, or cryptographic erasure only when the encryption-key granularity allows **the required subject or data scope** to be erased without destroying unrelated records.
- Propagate erase markers or a durable erasure registry through downstream projections. Define what happens when an older backup is restored: the recovery procedure must reapply applicable erasures before exposing restored or replayed data.
- Test deletion, delayed consumer replay, archival lookup and backup restore against the actual retention/erasure obligation. Verify effective key destruction and inaccessible residual copies when relying on cryptographic erasure.

## Exceptions

- Some systems intentionally preserve immutable audit records under explicit, overriding retention obligations; determine which records and actors legitimately qualify.
- Encryption, tightly controlled archival and finite retention may satisfy an actual requirement without destructive rewriting of every log segment; do not assume one legal obligation applies universally.

## Supporting publications

- [Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 11 — Databases and streams; State, streams, and immutability; Limits of immutability, printed pp. 447–448](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/) — page numbers correspond to the supplied 2016 early release, not the final 2017 edition.
