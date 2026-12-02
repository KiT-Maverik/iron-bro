---
id: SQLA-020
name: "Implicit SQL Column Contract Depends on Physical Schema"
summary: "A read or write depends on implicit column order, count or names, making routine schema changes alter behavior without an explicit contract."
source: ai
basis: literature-derived
categories: ["database","reliability"]
supportingPublications:
  - title: "Scott W. Ambler and Pramod J. Sadalage, Refactoring Databases: Evolutionary Database Design (2006), Ch. 2 §2.2.3 — Adding a column can break positional database consumers"
    link: "https://www.informit.com/store/refactoring-databases-evolutionary-database-design-9780321293534"
  - title: "Bill Karwin, SQL Antipatterns (2010), Ch. 19 — Implicit Columns, pp. 214–220"
    link: "https://www.pragprog.com/titles/bksqla/"
  - title: "Bill Karwin, SQL Antipatterns (2010), Appendix A — Rules of Normalization, p. 295"
    link: "https://www.pragprog.com/titles/bksqla/"
reporter: null
---

# Implicit SQL Column Contract Depends on Physical Schema

## Problem
An INSERT omits the target columns or a wildcard projection is consumed by ordinal position or exposed as a fixed public shape. Table schema changes or duplicate result names can silently change which values are read or written, even when the SQL still executes.

## Consequences
Adding or rearranging columns can break inserts or map values to wrong fields; joined duplicate names can overwrite values in some drivers. Newly added fields can accidentally become part of an externally visible contract.

## Detection
Do not treat physical column position as a domain identity; inspect any explicit positional contract before reporting.

Inspect positional inserts, INSERT SELECT mappings, wildcard projections, ordinal row access and driver result mapping. Trace the consumer's actual output contract and reproduce a plausible additive/reordered schema change or ambiguous joined result name. Confirm a dependency on physical layout or unintended output shape rather than merely detecting SELECT *.

## Remediation
Explicitly name target and source columns for durable statements; alias ambiguous outputs and map results by a stable named contract. Use deliberate DTO projections at boundaries. Test additive schema changes and migration compatibility; review generated SQL if an ORM manages mapping.

## Exceptions
Ad hoc inspection, controlled bulk imports with a versioned column-order contract, or stable ORM-managed complete-entity mappings can be legitimate. COUNT(*) is not a wildcard projection defect. DB-003 covers excess data cost; SE-013 covers actual inappropriate exposure; report the specific mechanism.

## Supporting publications
- [Ambler and Sadalage, *Refactoring Databases* (2006), Ch. 2 §2.2.3 — Adding a column can break positional database consumers](https://www.informit.com/store/refactoring-databases-evolutionary-database-design-9780321293534)
- [Bill Karwin, SQL Antipatterns (2010), Ch. 19 — Implicit Columns, pp. 214–220](https://www.pragprog.com/titles/bksqla/) — Pragmatic Bookshelf, first printing, ISBN 978-1-934356-55-5.
- [Bill Karwin, SQL Antipatterns (2010), Appendix A — Rules of Normalization, p. 295](https://www.pragprog.com/titles/bksqla/)
