---
id: SQLA-006
name: 'Generic Attribute Store Replacing Known Relational Schema'
summary: 'Known, constrained domain attributes are stored as generic name/value rows instead of being modeled explicitly.'
source: ai
basis: literature-derived
categories: ['database', 'architecture']
supportingPublications:
    - title: 'Bill Karwin, SQL Antipatterns (2010), Ch. 6 — Entity-Attribute-Value, pp. 73–88'
      link: 'https://www.pragprog.com/titles/bksqla/'
    - title: 'Bill Karwin, SQL Antipatterns (2010), Appendix A — Rules of Normalization, pp. 296–297'
      link: 'https://www.pragprog.com/titles/bksqla/'
reporter: null
---

# Generic Attribute Store Replacing Known Relational Schema

## Problem

An entity-attribute-value table stores core predictable attributes as arbitrary names and generic values to avoid schema changes. The application must reimplement the type, presence, permitted-name and relationship rules that the relational schema could otherwise enforce.

## Consequences

Invalid or missing mandatory attributes, inconsistent names and incompatible types can persist; ordinary filtering, sorting and reports require reconstruction or repeated joins.

## Detection

Inspect entity_id/attribute_name/value tables and dynamic attribute access. Distinguish fixed domain fields from genuinely user-defined metadata; check type, mandatory attributes, allowed names, references and representative reporting queries. Confirm missing invariants or disproportionate query complexity; the table shape alone is insufficient.

## Remediation

Promote known core fields into typed columns with constraints. Select single-table, concrete-table or class-table inheritance according to subtype variation and query needs; for genuinely dynamic attributes use a bounded, explicitly validated extension store and suitable indexes. Migrate and verify existing values before switching readers.

Normalization is not the same as splitting every attribute into generic child rows; evaluate the domain's actual dependencies and constraints.

## Exceptions

Dynamic product specifications, configurable forms or sparse user-defined fields may justify an EAV subset when validation, search and access costs are deliberately handled. Structured JSON or a document store is not automatically a defect; evaluate its actual contracts.

## Supporting publications

- [Bill Karwin, SQL Antipatterns (2010), Ch. 6 — Entity-Attribute-Value, pp. 73–88](https://www.pragprog.com/titles/bksqla/) — Pragmatic Bookshelf, first printing, ISBN 978-1-934356-55-5.
- [Bill Karwin, SQL Antipatterns (2010), Appendix A — Rules of Normalization, pp. 296–297](https://www.pragprog.com/titles/bksqla/)
