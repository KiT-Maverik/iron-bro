---
id: SQLA-012
name: 'Redundant or Unjustified Database Index Maintenance'
summary: 'Indexes consume material storage and write work without supporting an observed query, constraint or justified workload.'
source: ai
basis: literature-derived
categories: ['database', 'performance']
supportingPublications:
    - title: 'Scott W. Ambler and Pramod J. Sadalage, Refactoring Databases: Evolutionary Database Design (2006), Ch. 9 — Introduce Index (PDF pp. 246–248)'
      link: 'https://www.informit.com/store/refactoring-databases-evolutionary-database-design-9780321293534'
    - title: 'Bill Karwin, SQL Antipatterns (2010), Ch. 13 — Index Shotgun, pp. 148–160'
      link: 'https://www.pragprog.com/titles/bksqla/'
reporter: null
---

# Redundant or Unjustified Database Index Maintenance

## Problem

Indexes are added indiscriminately, including duplicate key indexes or overlapping combinations, without understanding the read workload, write rate and constraints. Their upkeep becomes a continuing cost even if they provide no meaningful benefit.

## Consequences

Inserts, updates and deletes pay additional maintenance cost; storage, cache pressure and index maintenance can grow. A large index portfolio can obscure which indexes actually address costly queries.

## Detection

Inspect actual database index definitions, including uniqueness, ordering, predicates, included columns, operator classes and indexes created for constraints. Compare with representative execution plans, usage statistics over a meaningful interval, write workload and maintenance costs. A zero usage counter or shared leading columns alone is insufficient; confirm semantic redundancy or sustained cost without an operational purpose.

## Remediation

Use workload measurement, plan inspection and representative experiments to nominate, test and retain beneficial indexes. Remove demonstrably redundant or unused indexes through a safe migration after checking constraints and rare critical workloads; benchmark write and read impact and keep a rollback plan. Rebuild or reorganize only where engine-specific evidence supports it.

## Exceptions

New systems with unknown workloads may reasonably start with a conservative estimate. Rare disaster-recovery, reporting or integrity-enforcing indexes can be essential. A wider index does not automatically replace a narrower index. DB-005 addresses an actual query-plan mismatch, not independent write overhead.

## Supporting publications

- [Ambler and Sadalage, _Refactoring Databases_ (2006), Ch. 9 — Introduce Index (PDF pp. 246–248)](https://www.informit.com/store/refactoring-databases-evolutionary-database-design-9780321293534)
- [Bill Karwin, SQL Antipatterns (2010), Ch. 13 — Index Shotgun, pp. 148–160](https://www.pragprog.com/titles/bksqla/) — Pragmatic Bookshelf, first printing, ISBN 978-1-934356-55-5.
