---
id: SQLA-029
name: 'Independent Many-to-Many Relationships Share One Intersection Table'
summary: 'Several independently varying relationship sets are encoded as one tuple, introducing redundant combinations or losing facts.'
source: ai
basis: literature-derived
categories: ['database', 'architecture', 'reliability']
supportingPublications:
    - title: 'Bill Karwin, SQL Antipatterns (2010), Appendix A — Rules of Normalization, pp. 303–307'
      link: 'https://www.pragprog.com/titles/bksqla/'
reporter: null
---

# Independent Many-to-Many Relationships Share One Intersection Table

## Problem

A single association table stores independent relationships such as reporters, assignees and reviewers of the same item in one row. Unrelated sets are forced to share row cardinality, nullable slots or combinations; another variant conflates eligibility for a product with current work assignments.

## Consequences

The model may require redundant combinations, fabricate missing values or prevent recording a valid relationship independently of another. Deleting one relationship can inadvertently remove another fact.

## Detection

Determine the predicate represented by each association and whether sets vary independently. Test unequal cardinalities, empty sets and independent insert/delete operations. Examine multivalued and join dependencies; confirm that decomposition preserves intended facts and does not generate spurious tuples. A ternary relationship is not inherently invalid.

## Remediation

Represent independent facts in separate association tables with appropriate keys and references. Where a genuine higher-arity relationship is necessary, retain its tuple identity and constraints. Test lossless reconstruction and eligibility versus actual assignment, and validate data during migration.

## Exceptions

A true ternary relationship, such as a specific engineer assigned to a specific task for a specific product where the combination is meaningful, should remain a tuple. Denormalized read models may be acceptable with controlled derivation. SQLA-001/008 concern repeated values in columns, not merged independent associations.

## Supporting publications

- [Bill Karwin, SQL Antipatterns (2010), Appendix A — Rules of Normalization, pp. 303–307](https://www.pragprog.com/titles/bksqla/) — Pragmatic Bookshelf, first printing, ISBN 978-1-934356-55-5.
