---
id: SQLA-024
name: "Database Schema Changes Lack Versioned Reproduction"
summary: "Durable schema changes are applied manually without a versioned, reproducible representation or controlled migration history."
source: ai
basis: literature-derived
categories: ["database","tooling","reliability"]
supportingPublications:
  - title: "Scott W. Ambler and Pramod J. Sadalage, Refactoring Databases: Evolutionary Database Design (2006), Chs. 1, 3–5 — Versioned DB artifacts, ordered refactorings and reproducible deployment"
    link: "https://www.informit.com/store/refactoring-databases-evolutionary-database-design-9780321293534"
  - title: "Vladimir Khorikov, Unit Testing: Principles, Practices, and Patterns (Manning, 2020), Ch. 10 — Version-controlled schema and reference data, pp. 230–234"
    link: https://www.manning.com/books/unit-testing
  - title: "Bill Karwin, SQL Antipatterns (2010), Ch. 24 — Diplomatic Immunity, pp. 267–277"
    link: "https://www.pragprog.com/titles/bksqla/"
reporter: null
---

# Database Schema Changes Lack Versioned Reproduction

## Problem
A project's maintained database schema, constraints, views, triggers or procedures evolve through direct edits or ad hoc SQL that is not captured in the authoritative release artifacts. Application versions cannot be reliably matched to database definitions.

## Consequences
Development, testing and production databases may diverge; fresh installation and recovery cannot reliably reconstruct the expected schema; changes escape normal review.

## Detection
Inspect repository migration history, schema-as-code definitions, deployment pipeline and database change process. Compare a clean build from the authoritative artifacts with the intended deployed schema, including database-side code. Confirm missing or untracked changes; do not infer absence merely because migrations are generated or managed elsewhere.

**Reference-data reproducibility (Khorikov, Ch. 10):** Alongside tables, constraints, views and stored procedures, identify application-required lookup/reference rows that a fresh schema needs to function. Determine whether their authoritative values and installation/update lifecycle are versioned with the database release, and whether a clean disposable deployment reproduces both structure and required fixed data. A developer-maintained 'model database' whose edits are not captured in reviewed artifacts prevents reproducible historical states. Migration-based delivery is one good choice, not an unconditional ban on controlled, versioned declarative schema management. Do not confuse ordinary user-editable records with immutable release reference data.

**Multi-team migration ordering (Ambler and Sadalage, Chs. 3–5):** Check that migration identifiers are unique across teams and applied in a stable, explicitly validated order. A single 'current schema version' integer does not by itself prove that independent branches applied the same set of scripts. Compare actual applied history or equivalent manifest with the release's expected changes, including data migrations, reference rows, triggers and view definitions. A fresh-environment rebuild and an upgrade from a supported previous version should converge to the intended schema; an approved versioned declarative process is an acceptable alternative to per-change scripts.

## Remediation
Capture schema and database-side logic in versioned authoritative definitions or migrations, review changes with application changes, and verify reproducible installation and upgrades in a disposable database. Use controlled roll-forward or tested rollback procedures as appropriate to the data-loss risk.

## Exceptions
A managed external database can have an independently governed, versioned change process; ephemeral exploratory databases may not require durable history. CA-034 addresses generated migration files excluded from review, while DB-008 addresses incompatible online transitions.

## Supporting publications
- [Ambler and Sadalage, *Refactoring Databases* (2006), Chs. 1, 3–5 — Versioned DB artifacts, ordered refactorings and reproducible deployment](https://www.informit.com/store/refactoring-databases-evolutionary-database-design-9780321293534)
- [Bill Karwin, SQL Antipatterns (2010), Ch. 24 — Diplomatic Immunity, pp. 267–277](https://www.pragprog.com/titles/bksqla/) — Pragmatic Bookshelf, first printing, ISBN 978-1-934356-55-5.
