---
id: DDIA-017
name: 'Cross-Row Write Skew Breaks a Predicate-Based Invariant'
summary: 'Concurrent transactions each pass a check of shared state and update different rows, so snapshot isolation allows both to commit while violating a business invariant.'
source: ai
basis: literature-derived
categories: ['database', 'reliability', 'backend']
supportingPublications:
    - title: 'Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 9 — Relying on linearizability; Constraints and uniqueness guarantees, printed pp. 320–322'
      link: 'https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/'
    - title: 'Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 7 — Preventing write skew and phantoms, printed pp. 237–242'
      link: 'https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/'
reporter: null
---

# Cross-Row Write Skew Breaks a Predicate-Based Invariant

## Problem

Two concurrent transactions read an invariant involving several records or a predicate, then write disjoint records. Both see a snapshot where their action is permitted and neither causes a direct write-write conflict, so each commits. The combined state violates the invariant (e.g., at least one on-call worker remains).

## Consequences

- Availability, reservation or allocation guarantees can be violated without any lost-update conflict on an individual row.
- Tests using sequential transactions may consistently pass although concurrent execution is unsafe.

## Detection

- Identify check-then-write decisions dependent on counts, absence of matching rows, quotas or relationships across entities; draw a two-transaction interleaving with disjoint writes.
- Determine actual isolation level, database constraints, predicate locking, serializable behavior and retries; run overlapping concurrent transactions and verify the post-commit invariant.
- Distinguish from DB-006's direct read-modify-write/lost update and SQLA-003's unenforced single-table domain uniqueness; report the most specific root cause once.

## Remediation

- Express the invariant at an authoritative enforcement boundary. Use a database UNIQUE/exclusion constraint when the rule can actually be represented by such a constraint; a UNIQUE constraint alone cannot enforce arbitrary predicates such as "at least one on-call worker remains." For ordinary missing uniqueness, prefer SQLA-003.
- For cross-row or absence-based predicates, use verified serializable isolation with **whole-transaction retries**, lock a stable shared guard row, or materialize and atomically maintain the relevant contention boundary. Do not assume `SELECT FOR UPDATE` protects a row that does not exist or prevents phantom inserts.
- If decisions span shards or replicas, verify that the chosen coordination protocol enforces the required invariant despite stale reads and competing writers. Test an overlapping two-transaction schedule that passes each local check but must not allow both commits; check retry and deadlock behavior.

## Exceptions

- A single-writer coordinator, effective predicate locks or enforced constraints may already serialize conflicting decisions.
- Eventual-consistency workflows may deliberately accept a temporary violation if reconciliation and business policy make it safe.

## Supporting publications

- [Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 9 — Relying on linearizability; Constraints and uniqueness guarantees, printed pp. 320–322](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/) — Constraint decisions across independent writes need an actual authoritative uniqueness or predicate-protection boundary.
- [Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 7 — Preventing write skew and phantoms, printed pp. 237–242](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/) — Section and pages refer to the supplied 2016 early release rather than the 2017 final edition.
