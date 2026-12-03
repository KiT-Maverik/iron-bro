---
id: SQLA-008
name: 'Repeated Columns for Variable-Cardinality Values'
summary: 'Numbered or repeated columns represent an arbitrarily sized collection of equivalent values instead of independently addressable rows.'
source: ai
basis: literature-derived
categories: ['database', 'architecture']
supportingPublications:
    - title: 'Scott W. Ambler and Pramod J. Sadalage, Refactoring Databases: Evolutionary Database Design (2006), Ch. 2 §2.4 — Tables with too many columns and repeated contact values'
      link: 'https://www.informit.com/store/refactoring-databases-evolutionary-database-design-9780321293534'
    - title: 'Bill Karwin, SQL Antipatterns (2010), Ch. 8 — Multicolumn Attributes, pp. 102–109'
      link: 'https://www.pragprog.com/titles/bksqla/'
    - title: 'Bill Karwin, SQL Antipatterns (2010), Appendix A — Rules of Normalization, pp. 298–299'
      link: 'https://www.pragprog.com/titles/bksqla/'
reporter: null
---

# Repeated Columns for Variable-Cardinality Values

## Problem

A table encodes a variable collection using sibling columns such as tag1, tag2, tag3. These fields have the same semantics but their position determines where a value happens to be stored.

## Consequences

The schema imposes an arbitrary capacity; filtering, counting, uniqueness and deletion require repeated expressions across columns. Adding capacity forces schema and consumer changes, and unused slots can introduce ambiguity.

## Detection

Look for numbered columns of the same type, repeated OR predicates or code scanning slots. Determine whether the fields represent interchangeable items or distinct named roles. Check actual maximum cardinality, membership queries, duplicate rules and how a new value is inserted or removed. Confirm mismatch with required variable cardinality or constraints.

Figure A.2 illustrates separating repeating groups into child rows; fixed semantically distinct roles are not repeating groups.

## Remediation

Use a dependent table with a foreign key to the parent and suitable uniqueness, value and ordering constraints. For many-to-many links use an association table. Backfill nonempty slots, preserving order only when meaningful; validate duplicates and compare counts before switching reads.

## Exceptions

Fixed semantically distinct roles such as creator, approver and assignee, or inherently fixed coordinate dimensions, may appropriately be columns. A fixed-size ordered representation can be valid if that is an actual stable domain requirement. SQLA-001 covers delimited strings; report one underlying collection-modeling defect.

## Supporting publications

- [Ambler and Sadalage, _Refactoring Databases_ (2006), Ch. 2 §2.4 — Tables with too many columns and repeated contact values](https://www.informit.com/store/refactoring-databases-evolutionary-database-design-9780321293534)
- [Bill Karwin, SQL Antipatterns (2010), Ch. 8 — Multicolumn Attributes, pp. 102–109](https://www.pragprog.com/titles/bksqla/) — Pragmatic Bookshelf, first printing, ISBN 978-1-934356-55-5.
- [Bill Karwin, SQL Antipatterns (2010), Appendix A — Rules of Normalization, pp. 298–299](https://www.pragprog.com/titles/bksqla/)
