---
id: SQLA-001
name: 'Delimited Relational References in a Single Column'
summary: 'A delimited string encodes individually queryable relational references that should be represented as rows.'
source: ai
basis: literature-derived
categories: ['database', 'architecture']
supportingPublications:
    - title: 'Bill Karwin, SQL Antipatterns (2010), Ch. 2 — Jaywalking, pp. 25–33'
      link: 'https://www.pragprog.com/titles/bksqla/'
    - title: 'Bill Karwin, SQL Antipatterns (2010), Ch. 8 — Multicolumn Attributes, pp. 102–109'
      link: 'https://www.pragprog.com/titles/bksqla/'
    - title: 'Bill Karwin, SQL Antipatterns (2010), Appendix A — Rules of Normalization, pp. 298–299'
      link: 'https://www.pragprog.com/titles/bksqla/'
reporter: null
---

# Delimited Relational References in a Single Column

## Problem

A column stores several foreign identifiers or independently managed scalar values as a comma-delimited string. Application code splits and rewrites the string rather than maintaining each relationship as a separately addressable fact.

## Consequences

Individual references cannot be protected by ordinary foreign keys or uniqueness constraints; delimiter parsing and length limits introduce ambiguous values, lost updates and expensive membership joins.

## Detection

Inspect migrations and ORM mappings for plural IDs in text columns; trace split/join, substring predicates and read-modify-write operations. Establish whether each member is independently queried, updated, counted or subject to referential integrity. Verify concrete integrity or workload requirements rather than treating all serialized data as suspect.

Figure A.2 illustrates the same independently addressable collection as repeated columns or a delimited cell; choose the signal matching the actual representation.

## Remediation

Model many-to-many relationships with an intersection table and appropriate foreign keys plus a unique pair or composite primary key; for dependent values, use a child table with suitable constraints. Backfill parsed values, quarantine malformed or dangling references, verify counts and migrate reads/writes safely.

## Exceptions

For repeated equivalent numbered columns rather than serialized strings, SQLA-008 provides more precise detection. Do not report both for a single collection-modeling defect.

Opaque source payloads or intentionally cached/exported strings that are consumed as a whole are valid. Native collection types may fit independent non-relational values when membership, validation and update semantics are adequate; do not prohibit them mechanically.

## Supporting publications

- [Bill Karwin, SQL Antipatterns (2010), Ch. 2 — Jaywalking, pp. 25–33](https://www.pragprog.com/titles/bksqla/) — Pragmatic Bookshelf, first printing, ISBN 978-1-934356-55-5.
- [Bill Karwin, SQL Antipatterns (2010), Ch. 8 — Multicolumn Attributes, pp. 102–109](https://www.pragprog.com/titles/bksqla/)
- [Bill Karwin, SQL Antipatterns (2010), Appendix A — Rules of Normalization, pp. 298–299](https://www.pragprog.com/titles/bksqla/)
