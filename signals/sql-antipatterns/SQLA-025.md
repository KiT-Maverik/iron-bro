---
id: SQLA-025
name: "Database-Owned Behavior Lacks Executable Contract Verification"
summary: "Application tests substitute or bypass the database behaviors that actually enforce important persistence invariants."
source: ai
basis: literature-derived
categories: ["database","testing","reliability"]
supportingPublications:
  - title: "Bill Karwin, SQL Antipatterns (2010), Ch. 24 — Diplomatic Immunity, pp. 274–277"
    link: "https://www.pragprog.com/titles/bksqla/"
  - title: "Gerard Meszaros, xUnit Test Patterns (2007), Ch. 13 and 25 — Database Contract and Stored Procedure Test, pp. 169–174, 650–676"
    link: https://www.informit.com/store/xunit-test-patterns-refactoring-test-code-9780131495050
reporter: null
---

# Database-Owned Behavior Lacks Executable Contract Verification

## Problem
Significant constraints, triggers, stored routines, views or ORM-generated query semantics are not exercised against a compatible database engine, even though correctness depends on them. Tests that mock the data-access layer cannot establish those contracts.

## Consequences
Database-specific regressions, missing constraints, invalid cascade effects or incorrect routine outputs may survive a green application test suite.

## Detection
Chapter 25 describes a **Stored Procedure Test** as a direct executable check of logic implemented in the database, rather than relying solely on an application's indirect use of it. Inventory stored routines, constraints, triggers and database-specific semantics that are part of the product contract, and establish whether a compatible real-engine test verifies them, including important rejected inputs.

Compare an in-memory or fake persistence implementation against contract-relevant behavior of the production engine, including constraints, triggers, generated keys, stored routines and transaction handling. A fast test is not deficient simply because it uses a fake; confirm which important database-owned guarantees lack any representative real-engine test. Chapter 13 of Meszaros distinguishes isolated domain tests from focused database contract tests.

Inventory database-owned rules and their consumers; inspect tests for real engine execution using representative schema and migrations. Identify consequential invariants not verified at that boundary, and check both valid behavior and rejected mutations. Do not require a real database for every application unit test.

## Remediation
Run focused stored-procedure and schema-contract checks against an isolated compatible database with representative migrations and data. Keep storage-independent domain tests fast; do not replace the database's own invariants with an incomplete fake merely to make the suite unit-sized.

Keep efficient domain tests against fakes when the tested behavior is storage-independent, but verify database-owned invariants and adapter mappings through a smaller dedicated suite backed by the actual compatible engine and versioned schema. Do not rebuild a complete database in a test double merely to avoid using the real one.

Add focused database contract tests using isolated, reproducible schemas and fixtures; verify constraints, triggers, procedures, relevant query results and migration behavior. Keep pure domain tests independent and use representative engine/version semantics where necessary. Ensure cleanup and failure isolation.

## Exceptions
Simple storage adapters with adequate existing integration coverage do not need redundant tests. A test double can verify caller behavior but cannot by itself certify engine-specific behavior. TE-017 covers negative-path omissions; TE-020 covers shared test state; TE-012 covers excessive mocking generally.

## Supporting publications
- [Gerard Meszaros, *xUnit Test Patterns*, Chapter 25 — Stored Procedure Test, pp. 654–660](https://www.informit.com/store/xunit-test-patterns-refactoring-test-code-9780131495050) — verifies database-owned routines directly rather than relying exclusively on caller tests.
- [Gerard Meszaros, *xUnit Test Patterns* (2007), Chapter 13, pp. 169–174](https://www.informit.com/store/xunit-test-patterns-refactoring-test-code-9780131495050) — distinguishes testing with a substitute from verifying the database's own behavior.
- [Bill Karwin, SQL Antipatterns (2010), Ch. 24 — Diplomatic Immunity, pp. 274–277](https://www.pragprog.com/titles/bksqla/) — Pragmatic Bookshelf, first printing, ISBN 978-1-934356-55-5.
