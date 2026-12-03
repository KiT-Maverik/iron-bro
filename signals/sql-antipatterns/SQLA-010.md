---
id: SQLA-010
name: 'Mutable Business Vocabulary Embedded in Database Schema'
summary: 'A value set intended to evolve as business data requires schema changes because it is encoded as a fixed database enumeration or literal constraint.'
source: ai
basis: literature-derived
categories: ['database', 'architecture']
supportingPublications:
    - title: 'Scott W. Ambler and Pramod J. Sadalage, Refactoring Databases: Evolutionary Database Design (2006), Ch. 7 — Add Lookup Table (PDF pp. 166–168)'
      link: 'https://www.informit.com/store/refactoring-databases-evolutionary-database-design-9780321293534'
    - title: 'Bill Karwin, SQL Antipatterns (2010), Ch. 11 — 31 Flavors, pp. 131–138'
      link: 'https://www.pragprog.com/titles/bksqla/'
reporter: null
---

# Mutable Business Vocabulary Embedded in Database Schema

## Problem

A column's allowed choices are defined in ENUM, a literal CHECK list or equivalent metadata even though authorized business changes must add, deactivate or annotate choices independently of software releases.

## Consequences

Routine changes require migrations and coordinated deployments; application lists may drift from database rules; deleting obsolete choices can invalidate historical records or obscure their meaning.

## Detection

Inspect allowed-value DDL, application constants and historical changes. Establish who owns the vocabulary, how often it changes and whether old values must remain visible but unavailable for new records. Check actual migration impact, database engine behavior and whether the domain requires independent configuration. A fixed enum by itself is not evidence.

## Remediation

For genuinely mutable reference data, use a lookup table with a stable key and foreign key, adding active/retired flags or other metadata as needed. Keep historical references valid and enforce eligibility for new assignments separately; derive UI choices from the canonical source. Coordinate behavioral changes and migration compatibility; a lookup row alone does not implement a new workflow state.

## Exceptions

Stable closed sets and code-defined state machines with transitions tied to releases can legitimately use enums or CHECK constraints. Cross-field CHECK rules remain valuable. Do not replace stable domain invariants with arbitrary runtime configuration. AR-015 covers independent copies of the same vocabulary when drift is the actual issue.

## Supporting publications

- [Ambler and Sadalage, _Refactoring Databases_ (2006), Ch. 7 — Add Lookup Table (PDF pp. 166–168)](https://www.informit.com/store/refactoring-databases-evolutionary-database-design-9780321293534)
- [Bill Karwin, SQL Antipatterns (2010), Ch. 11 — 31 Flavors, pp. 131–138](https://www.pragprog.com/titles/bksqla/) — Pragmatic Bookshelf, first printing, ISBN 978-1-934356-55-5.
