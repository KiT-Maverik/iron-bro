---
id: DDIA-017
name: "Cross-Row Write Skew Breaks a Predicate-Based Invariant"
summary: "Concurrent transactions each pass a check of shared state and update different rows, so snapshot isolation allows both to commit while violating a business invariant."
source: ai
basis: literature-derived
categories: ["database", "reliability", "backend"]
supportingPublications:
  - title: "Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 9 — Relying on linearizability; Constraints and uniqueness guarantees, printed pp. 320–322"
    link: "https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/"
  - title: "Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 7 — Preventing write skew and phantoms, printed pp. 237–242"
    link: "https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/"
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
For globally unique names or cross-shard reservations, verify that an enforcement boundary provides the required atomic/linearizable decision rather than relying on read checks from potentially stale replicas. Prefer SQLA-003 when the exact defect is a missing ordinary database UNIQUE constraint and DDIA-017 when concurrent disjoint writes evade the chosen isolation guarantee.

- Enforce an appropriate database invariant (e.g., unique/exclusion constraint), use serializable isolation with whole-transaction retries, or lock/materialize the shared contention boundary safely.
- For predicate/absence checks, do not assume SELECT FOR UPDATE protects a row that does not exist; verify protection for phantoms.

## Exceptions
- A single-writer coordinator, effective predicate locks or enforced constraints may already serialize conflicting decisions.
- Eventual-consistency workflows may deliberately accept a temporary violation if reconciliation and business policy make it safe.

## Supporting publications
- [Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 9 — Relying on linearizability; Constraints and uniqueness guarantees, printed pp. 320–322](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/) — Constraint decisions across independent writes need an actual authoritative uniqueness or predicate-protection boundary.
- [Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 7 — Preventing write skew and phantoms, printed pp. 237–242](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/) — Section and pages refer to the supplied 2016 early release rather than the 2017 final edition.
