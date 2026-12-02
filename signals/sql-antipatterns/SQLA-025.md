---
id: SQLA-025
name: "Database-Owned Behavior Lacks Executable Contract Verification"
summary: "Application tests substitute or bypass the database behaviors that actually enforce important persistence invariants."
source: ai
basis: literature-derived
categories: ["database","testing","reliability"]
supportingPublications:
  - title: "Vladimir Khorikov, Unit Testing: Principles, Practices, and Patterns (Manning, 2020), Chs. 8, 10 — Real managed dependencies and in-memory DB mismatch, pp. 190–193, 246"
    link: https://www.manning.com/books/unit-testing
  - title: "Bill Karwin, SQL Antipatterns (2010), Ch. 24 — Diplomatic Immunity, pp. 274–277"
    link: "https://www.pragprog.com/titles/bksqla/"
reporter: null
---

# Database-Owned Behavior Lacks Executable Contract Verification

## Problem
Significant constraints, triggers, stored routines, views or ORM-generated query semantics are not exercised against a compatible database engine, even though correctness depends on them. Tests that mock the data-access layer cannot establish those contracts.

## Consequences
Database-specific regressions, missing constraints, invalid cascade effects or incorrect routine outputs may survive a green application test suite.

## Detection
Inventory database-owned rules and their consumers; inspect tests for real engine execution using representative schema and migrations. Identify consequential invariants not verified at that boundary, and check both valid behavior and rejected mutations. Do not require a real database for every application unit test.

**Incompatible database substitute (Khorikov, Chs. 8, 10):** Confirm which engine enforces the persistence contract in production and which engine the purported database-integration tests actually invoke. A memory-only fake or a different DBMS may omit, relax or reinterpret foreign keys, transaction isolation, SQL dialect, collations, generated values or ORM queries. Demonstrate a material contract difference rather than rejecting SQLite or in-memory operation by name alone. An in-memory instance of the same engine can be representative; a different engine can be appropriate for a truly engine-agnostic narrow adapter contract but cannot certify untested production-specific behavior. Retain quick fake-backed tests for application decisions and cover material persistence guarantees on a compatible real engine.

## Remediation
Add focused database contract tests using isolated, reproducible schemas and fixtures; verify constraints, triggers, procedures, relevant query results and migration behavior. Keep pure domain tests independent and use representative engine/version semantics where necessary. Ensure cleanup and failure isolation.

## Exceptions
Simple storage adapters with adequate existing integration coverage do not need redundant tests. A test double can verify caller behavior but cannot by itself certify engine-specific behavior. TE-017 covers negative-path omissions; TE-020 covers shared test state; TE-012 covers excessive mocking generally.

## Supporting publications
- [Bill Karwin, SQL Antipatterns (2010), Ch. 24 — Diplomatic Immunity, pp. 274–277](https://www.pragprog.com/titles/bksqla/) — Pragmatic Bookshelf, first printing, ISBN 978-1-934356-55-5.
