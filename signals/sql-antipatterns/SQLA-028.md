---
id: SQLA-028
name: 'Repeated Relational Facts Violate Functional Dependencies'
summary: "A writable relation stores the same fact under multiple keys because attributes depend on a different determinant than the row's intended identity."
source: ai
basis: literature-derived
categories: ['database', 'architecture', 'reliability']
supportingPublications:
    - title: 'Scott W. Ambler and Pramod J. Sadalage, Refactoring Databases: Evolutionary Database Design (2006), Ch. 6 — Move Column and normalization trade-offs (PDF pp. 125–128)'
      link: 'https://www.informit.com/store/refactoring-databases-evolutionary-database-design-9780321293534'
    - title: 'Bill Karwin, SQL Antipatterns (2010), Appendix A — Rules of Normalization, pp. 300–303'
      link: 'https://www.pragprog.com/titles/bksqla/'
reporter: null
---

# Repeated Relational Facts Violate Functional Dependencies

## Problem

A relation stores attributes determined by a proper subset of a candidate key, by a non-key determinant, or by another determinant that is not a superkey. For example, a customer's current email is independently writable on many orders even though it is a fact about the customer, not the order.

## Consequences

Partial updates can produce conflicting values for the same fact; inserts may require unrelated data and deletion of the last dependent row can lose a fact that should survive.

## Detection

Identify candidate keys and real functional dependencies from domain rules, not just coincidental equality in sample data. Locate independently writable copies and demonstrate a possible update, insert or delete anomaly. Distinguish historical snapshots, materialized projections and facts with genuinely different meanings. Consider all candidate keys when assessing BCNF.

## Remediation

Decompose into relations whose keys match the determinants, using appropriate keys and references; verify lossless reconstruction and preservation of required dependencies. Where a measured denormalized representation is justified, define canonical ownership, update coordination and consistency checks. Migrate conflicting copies using domain rules.

## Exceptions

Historical invoice addresses, immutable event snapshots, derived caches and measured denormalization can legitimately duplicate values with different semantics or controlled synchronization. AR-015 covers generic multiple sources of truth; report this narrower relational mechanism once. Do not require a specific normal form without evidence of a relevant anomaly.

## Supporting publications

- [Ambler and Sadalage, _Refactoring Databases_ (2006), Ch. 6 — Move Column and normalization trade-offs (PDF pp. 125–128)](https://www.informit.com/store/refactoring-databases-evolutionary-database-design-9780321293534)
- [Bill Karwin, SQL Antipatterns (2010), Appendix A — Rules of Normalization, pp. 300–303](https://www.pragprog.com/titles/bksqla/) — Pragmatic Bookshelf, first printing, ISBN 978-1-934356-55-5.
