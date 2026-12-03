---
id: SQLA-004
name: 'Persistent Entity Rows Without Stable Key'
summary: 'A relational entity that needs unique row identity or references has no enforced stable candidate key.'
source: ai
basis: literature-derived
categories: ['database', 'reliability']
supportingPublications:
    - title: 'Scott W. Ambler and Pramod J. Sadalage, Refactoring Databases: Evolutionary Database Design (2006), Ch. 6 — Introduce Surrogate Key and Replace Surrogate Key With Natural Key (PDF pp. 112–116, 152–155)'
      link: 'https://www.informit.com/store/refactoring-databases-evolutionary-database-design-9780321293534'
    - title: 'Bill Karwin, SQL Antipatterns (2010), Ch. 4 — ID Required, pp. 55–56, 61–64'
      link: 'https://www.pragprog.com/titles/bksqla/'
reporter: null
---

# Persistent Entity Rows Without Stable Key

## Problem

A persistent relational entity is modeled without a primary key or equivalent non-null uniqueness guarantee even though application operations need to identify specific rows, prevent duplicate logical records or reference them.

## Consequences

Updates and deletes may affect multiple indistinguishable rows; duplicates can be hard to reconcile; dependent relationships and ORM identity handling become unreliable.

## Detection

Inspect effective DDL and database catalog, not just ORM annotations. Trace how rows are read, updated, deleted or referenced; determine the intended unique identity and whether existing non-null unique constraints already enforce it. Demonstrate ambiguous addressing or prohibited duplicates from schema evidence or with a disposable test database; never insert artificial duplicates into production to prove a point.

## Remediation

Choose an immutable-enough natural, compound or generated key that fits the entity. Clean existing duplicates and ensure non-null semantics before applying the key; verify all reference paths and migrations.

## Exceptions

Staging tables, transient import buffers, append-only multisets or views that intentionally permit indistinguishable rows may not require a primary key. An equivalent enforced candidate key may satisfy the actual requirement even if a specific PRIMARY KEY declaration is absent.

## Supporting publications

- [Ambler and Sadalage, _Refactoring Databases_ (2006), Ch. 6 — Introduce Surrogate Key and Replace Surrogate Key With Natural Key (PDF pp. 112–116, 152–155)](https://www.informit.com/store/refactoring-databases-evolutionary-database-design-9780321293534)
- [Bill Karwin, SQL Antipatterns (2010), Ch. 4 — ID Required, pp. 55–56, 61–64](https://www.pragprog.com/titles/bksqla/) — Pragmatic Bookshelf, first printing, ISBN 978-1-934356-55-5.
