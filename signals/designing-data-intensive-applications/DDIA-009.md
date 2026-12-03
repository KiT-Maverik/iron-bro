---
id: DDIA-009
name: 'Former Leader Continues Accepting Writes After Failover'
summary: 'A leader replacement can become authoritative while the old leader is still able to perform or acknowledge writes, without an enforceable fencing or epoch guard.'
source: ai
basis: literature-derived
categories: ['database', 'reliability', 'architecture']
supportingPublications:
    - title: 'Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 8 — Knowledge, Truth and Lies; The leader and the lock; Fencing tokens, printed pp. 291–295; Ch. 9 — Relying on linearizability; Locking and leader election, printed pp. 320–321'
      link: 'https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/'
    - title: 'Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 5 — Leaders and Followers; Leader failure: failover, printed pp. 150–152'
      link: 'https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/'
reporter: null
---

# Former Leader Continues Accepting Writes After Failover

## Problem

After a suspected failure or network partition, the cluster promotes a replacement leader. The old leader may not know that it has been demoted and can continue accepting writes or performing associated exclusive work. If downstream storage or consumers do not reject stale leader epochs, two parties may act as the authoritative writer.

## Consequences

- Divergent history, lost or conflicting writes, double execution of a leader-only job, or corruption of an exclusive state transition.
- An automatic failover that improves availability may create an integrity incident when leadership is only an advisory belief.

## Detection

- Trace election/lease, promotion and write paths, including _actual enforcement_ of leader generation/epoch or fencing tokens at shared resources, not merely leader flags in process memory.
- Simulate a partitioned old leader and promoted replacement; establish whether the former can still commit or externally publish exclusive effects.
- Distinguish a correctly fenced datastore-provided failover contract from custom leader logic; do not assume all single-leader databases lack protection.

## Remediation

- Enforce monotonically increasing leadership terms, epochs or fencing tokens at the resource that accepts exclusive writes; reject operations from an obsolete term.
- Stop old-leader traffic, make clients rediscover the authoritative endpoint, and test failover/rejoin under delayed messages and process pauses.

## Exceptions

- A database or coordination system may already ensure old-leader write rejection through its own authoritative protocol.
- Read-only replicated nodes and independent idempotent workers do not require a global single-writer constraint without a relevant invariant.

## Supporting publications

- [Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 8 — Knowledge, Truth and Lies; The leader and the lock; Fencing tokens, printed pp. 291–295; Ch. 9 — Relying on linearizability; Locking and leader election, printed pp. 320–321](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/) — Stale lease owners after pauses can continue writing unless a newer authority is enforced at the resource, and election must rely on effective coordination.
- [Martin Kleppmann, _Designing Data-Intensive Applications_, Sixth Early Release (July 2016), Ch. 5 — Leaders and Followers; Leader failure: failover, printed pp. 150–152](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/). Page labels refer to the supplied early-release PDF rather than the final 2017 edition.
