---
id: SQLA-005
name: 'Unenforced Relational Referential Integrity'
summary: 'A relationship that requires valid parent records relies on application checks instead of an effective integrity mechanism.'
source: ai
basis: literature-derived
categories: ['database', 'reliability']
supportingPublications:
    - title: 'Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 7 — The need for multi-object transactions, printed pp. 222–223'
      link: 'https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/'
    - title: 'Scott W. Ambler and Pramod J. Sadalage, Refactoring Databases: Evolutionary Database Design (2006), Ch. 8 — Foreign Key Constraints; Ch. 11 — Introduce New Column/Table (PDF pp. 291–294)'
      link: 'https://www.informit.com/store/refactoring-databases-evolutionary-database-design-9780321293534'
    - title: 'Bill Karwin, SQL Antipatterns (2010), Ch. 5 — Keyless Entry, pp. 65–72'
      link: 'https://www.pragprog.com/titles/bksqla/'
    - title: 'Bill Karwin, SQL Antipatterns (2010), Ch. 7 — Polymorphic Associations, pp. 89–101'
      link: 'https://www.pragprog.com/titles/bksqla/'
reporter: null
---

# Unenforced Relational Referential Integrity

## Problem

Tables contain logical foreign references but lack an enforced foreign key or equivalent integrity mechanism despite requiring the parent to exist. Service-level existence checks, manual cascading deletes or cleanup jobs are expected to keep all writers consistent.

## Consequences

Concurrent writes, direct SQL or overlooked mutation paths can introduce orphans. Reports become unreliable and repair may be impossible when the correct parent is unknown.

## Detection

Compare ORM relationships, migrations and deployed constraints; check enforcement status, parent key and delete/update semantics. Identify alternate writers and concurrent insert/delete interleavings. Verify a prohibited orphan can be committed; distinguish intentional cross-store references and tolerated dangling historical identifiers.

When a previously enforced foreign key is removed, investigate which alternative guarantee now prevents invalid parent references across all permitted writers and direct SQL. A desired performance gain alone does not prove that weakening the invariant is safe.

## Remediation

Add appropriately scoped foreign keys where supported, selecting RESTRICT, CASCADE, SET NULL or another supported policy from domain lifecycle requirements. Audit and reconcile existing orphans before validation; index relevant columns where workload warrants it. If enforcement must be external, document and test its atomicity and reconciliation guarantees.

## Exceptions

SQLA-007 covers type-discriminated references to multiple tables, where target identity and exclusivity need specialized checks. Avoid reporting both for the same missing integrity mechanism.

Cross-service/store references, deliberately weak historical references and constrained platforms may require explicit alternative policies. A nullable relationship is not a violation when null is legitimate. Do not add destructive cascading behavior by default.

## Supporting publications

- [Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 7 — The need for multi-object transactions, printed pp. 222–223](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/) — Coordinated multi-object changes may be required to maintain intended reference validity under failures and concurrency.
- [Ambler and Sadalage, _Refactoring Databases_ (2006), Ch. 8 — Foreign Key Constraints; Ch. 11 — Introduce New Column/Table (PDF pp. 291–294)](https://www.informit.com/store/refactoring-databases-evolutionary-database-design-9780321293534)
- [Bill Karwin, SQL Antipatterns (2010), Ch. 5 — Keyless Entry, pp. 65–72](https://www.pragprog.com/titles/bksqla/) — Pragmatic Bookshelf, first printing, ISBN 978-1-934356-55-5.
- [Bill Karwin, SQL Antipatterns (2010), Ch. 7 — Polymorphic Associations, pp. 89–101](https://www.pragprog.com/titles/bksqla/)
