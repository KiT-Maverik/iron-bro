---
id: DDIA-010
name: 'Replica Conflict Merge Resurrects Deleted Entities'
summary: 'A delete is represented only by absence or an unversioned removal so stale replica state can reintroduce an entity during reconciliation.'
source: ai
basis: literature-derived
categories: ['database', 'reliability', 'data-engineering']
supportingPublications:
    - title: 'Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 11 — Databases and streams; Log compaction, printed p. 441'
      link: 'https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/'
    - title: 'Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 5 — Leaderless replication; Detecting concurrent writes; deletion tombstones, printed pp. 183–186'
      link: 'https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/'
reporter: null
---

# Replica Conflict Merge Resurrects Deleted Entities

## Problem

Replicas or offline clients merge state after independent writes. One replica deletes an item, but another retains an older version. If the system cannot distinguish _deleted after version V_ from _never seen_, the older replica can re-add the item when its state is merged.

## Consequences

- Deleted or revoked data appears again after synchronization, potentially violating user expectations and retention requirements.
- Repeated merges may oscillate state or make deletion semantics dependent on replica order.

## Detection

- Inspect deletion propagation, anti-entropy, sibling merge functions, version vectors and retention/tombstone cleanup policies in multi-writer or eventually consistent stores.
- Reproduce delete on one replica while another is offline; reconnect out of order and inspect whether a stale surviving value reappears.
- Separate database-managed deletion semantics from custom application conflict resolution; do not presume the database has this flaw without inspecting its guarantees and config.

## Remediation

- Represent deletion with a causally ordered tombstone, versioned remove operation or an equivalent supported set/merge design; retain deletion evidence through the relevant reconciliation horizon.
- Define when tombstones may be garbage-collected, taking offline clients and legal erasure requirements into account; test delayed replay and resurrection scenarios.

## Exceptions

- Strongly consistent deletion operations or a backend with verified anti-entropy/tombstone handling may already prevent this problem.
- Where the data are intentionally append-only or state is not replicated across independently writable copies, this mechanism is not applicable.

## Supporting publications

- [Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 11 — Databases and streams; Log compaction, printed p. 441](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/) — Compacted change streams require a deletion marker to preserve the fact that a key was removed when reconstructing current state.
- [Martin Kleppmann, _Designing Data-Intensive Applications_, Sixth Early Release (July 2016), Ch. 5 — Leaderless replication; Detecting concurrent writes; deletion tombstones, printed pp. 183–186](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/). Page labels refer to the supplied early-release PDF rather than the final 2017 edition.
