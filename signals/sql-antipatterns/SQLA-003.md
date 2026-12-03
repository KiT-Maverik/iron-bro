---
id: SQLA-003
name: 'Surrogate Key Without Required Domain Uniqueness'
summary: 'A generated row identifier exists but the database permits duplicate logical entities or associations forbidden by the domain.'
source: ai
basis: literature-derived
categories: ['database', 'reliability']
supportingPublications:
    - title: 'Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 9 — Relying on linearizability; Constraints and uniqueness guarantees, printed pp. 320–322'
      link: 'https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/'
    - title: 'Scott W. Ambler and Pramod J. Sadalage, Refactoring Databases: Evolutionary Database Design (2006), Ch. 6 — Introduce Surrogate Key (PDF pp. 112–115)'
      link: 'https://www.informit.com/store/refactoring-databases-evolutionary-database-design-9780321293534'
    - title: 'Bill Karwin, SQL Antipatterns (2010), Ch. 4 — ID Required, pp. 54–64'
      link: 'https://www.pragprog.com/titles/bksqla/'
    - title: 'Bill Karwin, SQL Antipatterns (2010), Appendix A — Rules of Normalization, pp. 295–296'
      link: 'https://www.pragprog.com/titles/bksqla/'
reporter: null
---

# Surrogate Key Without Required Domain Uniqueness

## Problem

A generated primary key identifies each physical row while a business identifier or relationship tuple that must be unique has no corresponding database constraint. A join table can therefore hold the same relationship more than once.

## Consequences

Duplicate associations distort counts and joins; concurrent inserts can bypass application-only duplicate checks; redundant keys and indexes may add needless storage when no separate row identity is needed.

## Detection

Inspect primary keys, UNIQUE constraints and association-table migrations. Identify the actual business identity, including tenant scope, null semantics and whether multiple historical associations are allowed. Demonstrate that two prohibited equivalent rows can be inserted with different surrogate IDs. A generic id column is not itself evidence.

The source's surrogate-key example retains a unique index on the original composite natural key. When replacing a natural PK, verify that independently required business uniqueness survives; generated IDs do not enforce it by themselves.

## Remediation

Enforce the actual invariant with an appropriate composite primary key or unique constraint. Keep surrogate identity when referenced externally or needed by the ORM; otherwise consider a composite or stable natural key. Deduplicate existing rows using domain rules before adding constraints; test concurrent insertion.

## Exceptions

Generated identifiers are appropriate for mutable, long or externally referenced natural keys. Repeated associations may represent legitimate history, quantities or distinct events; model their identity accordingly. Consistent id naming alone is a style choice.

## Supporting publications

- [Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 9 — Relying on linearizability; Constraints and uniqueness guarantees, printed pp. 320–322](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/) — Concurrent attempts to reserve the same domain identifier need effective uniqueness enforcement, not a preceding read-only availability check.
- [Ambler and Sadalage, _Refactoring Databases_ (2006), Ch. 6 — Introduce Surrogate Key (PDF pp. 112–115)](https://www.informit.com/store/refactoring-databases-evolutionary-database-design-9780321293534)
- [Bill Karwin, SQL Antipatterns (2010), Ch. 4 — ID Required, pp. 54–64](https://www.pragprog.com/titles/bksqla/) — Pragmatic Bookshelf, first printing, ISBN 978-1-934356-55-5.
- [Bill Karwin, SQL Antipatterns (2010), Appendix A — Rules of Normalization, pp. 295–296](https://www.pragprog.com/titles/bksqla/)
