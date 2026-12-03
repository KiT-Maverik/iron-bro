---
id: SQLA-014
name: 'Ordinary Stored Values Masquerade as Missing Data'
summary: 'An otherwise meaningful scalar or artificial referenced row stands for absence, forcing unrelated queries to recognize an implicit sentinel convention.'
source: ai
basis: literature-derived
categories: ['database', 'architecture', 'reliability']
supportingPublications:
    - title: 'Scott W. Ambler and Pramod J. Sadalage, Refactoring Databases: Evolutionary Database Design (2006), Ch. 7 — Introduce Default Value and Make Column Non-Nullable (PDF pp. 192–196)'
      link: 'https://www.informit.com/store/refactoring-databases-evolutionary-database-design-9780321293534'
    - title: 'Bill Karwin, SQL Antipatterns (2010), Ch. 14 — Fear of the Unknown, pp. 165–172'
      link: 'https://www.pragprog.com/titles/bksqla/'
reporter: null
---

# Ordinary Stored Values Masquerade as Missing Data

## Problem

A schema prohibits NULL even for legitimately absent facts, so values such as zero, negative numbers, empty strings, special dates or dummy parent records are used to represent unknown or inapplicable data. Each consumer must know the convention and distinguish it from actual values.

## Consequences

Sentinels can contaminate sums, averages, joins and reports, collide with newly legitimate values, and produce fake business entities or misleading foreign references.

## Detection

Trace defaults, NOT NULL constraints, placeholder rows and repeated exclusions in SQL and ORM logic. Establish whether the sentinel is distinguishable from valid data and whether all consumers preserve the distinction. Test aggregation and future legitimate values; confirm a missing-value contract rather than flagging every special constant.

Before introducing a default or replacing historical NULLs, establish whether absent/unknown is meaningful and whether a proposed replacement is genuinely valid. A placeholder chosen merely to make a constraint migration pass can erase meaningful uncertainty.

## Remediation

Represent a single missing-value case with a nullable typed column where appropriate. If several absent states have distinct business meanings, model them explicitly with a status/discriminant and enforce consistency with the value. Migrate sentinel data carefully, removing dummy references only after resolving genuine uses, and test downstream reports and filters.

## Exceptions

An external file format may require a documented sentinel translated at the boundary; protocol-reserved values or explicitly modeled domain states may be legitimate. A genuine numeric zero is not absence. SQLA-013 concerns how SQL evaluates nullable operands, not whether absence was encoded as data.

## Supporting publications

- [Ambler and Sadalage, _Refactoring Databases_ (2006), Ch. 7 — Introduce Default Value and Make Column Non-Nullable (PDF pp. 192–196)](https://www.informit.com/store/refactoring-databases-evolutionary-database-design-9780321293534)
- [Bill Karwin, SQL Antipatterns (2010), Ch. 14 — Fear of the Unknown, pp. 165–172](https://www.pragprog.com/titles/bksqla/) — Pragmatic Bookshelf, first printing, ISBN 978-1-934356-55-5.
