---
id: SQLA-007
name: 'Polymorphic References Without Enforced Target Identity'
summary: 'A type discriminator and shared identifier reference different tables without preserving the required target identity and relationship cardinality.'
source: ai
basis: literature-derived
categories: ['database', 'architecture', 'reliability']
supportingPublications:
    - title: 'Bill Karwin, SQL Antipatterns (2010), Ch. 7 — Polymorphic Associations, pp. 89–101'
      link: 'https://www.pragprog.com/titles/bksqla/'
    - title: 'Bill Karwin, SQL Antipatterns (2010), Appendix A — Rules of Normalization, p. 296'
      link: 'https://www.pragprog.com/titles/bksqla/'
reporter: null
---

# Polymorphic References Without Enforced Target Identity

## Problem

A relational association stores a target type and ID instead of an enforceable reference to a single target relation. The discriminator determines which table owns the ID, but the schema does not establish that the selected parent exists or that exactly the intended association is present.

## Consequences

Incorrect type/ID combinations or deleted targets can leave invalid references. Identical IDs in different tables can produce wrong joins when the discriminator is omitted. Adding target types can require changes to multiple query paths.

## Detection

Check whether the same scalar ID can denote different target domains and whether the discriminator is consistently required to interpret it.

Inspect columns such as target_type/target_id, ORM polymorphic relations, migrations and generated SQL. Trace parent validation, deletes, discriminator restrictions and all writers. Test overlapping IDs across parent tables, unknown types, missing parents and exclusivity where required. Confirm an actual unenforced invariant or material query burden; do not flag polymorphism alone.

## Remediation

Consider a shared supertype table with a foreign key from the referencing entity and correctly constrained subtypes. Alternatively use explicit per-target association tables or nullable foreign keys with an exclusive-choice constraint where supported. Separate association tables need additional enforcement if exactly one target across tables is mandatory. Migrate and validate type/ID pairs before removing old fields.

## Exceptions

An intentionally extensible plugin model, external targets or an ORM with demonstrably adequate integrity enforcement may justify the design. A discriminator over a single referenced table with effective constraints is not this problem. Report SQLA-005 instead if the sole issue is an ordinary missing foreign key.

## Supporting publications

- [Bill Karwin, SQL Antipatterns (2010), Ch. 7 — Polymorphic Associations, pp. 89–101](https://www.pragprog.com/titles/bksqla/) — Pragmatic Bookshelf, first printing, ISBN 978-1-934356-55-5.
- [Bill Karwin, SQL Antipatterns (2010), Appendix A — Rules of Normalization, p. 296](https://www.pragprog.com/titles/bksqla/)
