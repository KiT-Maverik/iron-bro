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
Identify meaningful rules owned by the database: constraints, triggers, stored routines, cascades, views, vendor-specific query behavior or transaction semantics. Trace which actual-engine tests execute the versioned schema and assert those rules with both accepted and rejected representative inputs. Check whether tests exercise the relevant production engine/configuration rather than only a fake or mocked repository.

A fake is appropriate for storage-independent domain logic; the finding requires an important database-owned guarantee with **no adequate compatible-engine verification**. For a specific omitted invalid input handled in application code, TE-017 may be narrower. For rollback isolation problems, use TE-044, and do not count the same missing contract as multiple findings.

## Remediation
Keep focused domain tests fast, but add a dedicated, reproducible compatible-engine suite for each material database contract. Use isolated schemas/migrations, check relevant valid and rejected mutations, and verify outcomes such as constraint errors, durable state and side effects. Test adapter mapping and integration at their genuine boundary; do not emulate full database semantics inside a fragile test double.

## Exceptions
Simple storage adapters with adequate existing integration coverage do not need redundant tests. A test double can verify caller behavior but cannot by itself certify engine-specific behavior. TE-017 covers negative-path omissions; TE-020 covers shared test state; TE-012 covers excessive mocking generally.

