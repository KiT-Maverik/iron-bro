---
id: SQLA-025
name: 'Database-Owned Behavior Lacks Executable Contract Verification'
summary: 'Application tests substitute or bypass the database behaviors that actually enforce important persistence invariants.'
source: ai
basis: literature-derived
categories: ['database', 'testing', 'reliability']
supportingPublications:
    - title: 'Scott W. Ambler and Pramod J. Sadalage, Refactoring Databases: Evolutionary Database Design (2006), Chs. 1, 3–4 — DB regression tests; Ch. 11 — Introduce View (PDF pp. 295–298)'
      link: 'https://www.informit.com/store/refactoring-databases-evolutionary-database-design-9780321293534'
    - title: 'Vladimir Khorikov, Unit Testing: Principles, Practices, and Patterns (Manning, 2020), Chs. 8, 10 — Real managed dependencies and in-memory DB mismatch, pp. 190–193, 246'
      link: https://www.manning.com/books/unit-testing
    - title: 'Bill Karwin, SQL Antipatterns (2010), Ch. 24 — Diplomatic Immunity, pp. 274–277'
      link: 'https://www.pragprog.com/titles/bksqla/'
    - title: 'Gerard Meszaros, xUnit Test Patterns (2007), Ch. 13 and 25 — Database Contract and Stored Procedure Test, pp. 169–174, 650–676'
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

**Incompatible database substitute (Khorikov, Chs. 8, 10):** Confirm which engine enforces the persistence contract in production and which engine the purported database-integration tests actually invoke. A memory-only fake or a different DBMS may omit, relax or reinterpret foreign keys, transaction isolation, SQL dialect, collations, generated values or ORM queries. Demonstrate a material contract difference rather than rejecting SQLite or in-memory operation by name alone. An in-memory instance of the same engine can be representative; a different engine can be appropriate for a truly engine-agnostic narrow adapter contract but cannot certify untested production-specific behavior. Retain quick fake-backed tests for application decisions and cover material persistence guarantees on a compatible real engine.

**Database-refactoring regression gate (Ambler and Sadalage, Chs. 3–4):** Where a transition uses old/new columns plus synchronization triggers or views, test writes from both generations of consumers, migrated-value parity, constraint/default behavior and cleanup after retiring the old representation. Exercise the database-backed external access programs affected by a schema change, not just the new application path. Preproduction deployment tests should reflect the actual migration sequence; production smoke checks must avoid destructive side effects.

**Database view regression (Ambler and Sadalage, Ch. 11):** For a reporting view that aggregates joins, test actual-engine results against representative multi-row child relations and expected grouping/filter contracts. The book provides an illustrative reporting view but does not explicitly warn about double-counting in its Figure 11.4; verifying the query's aggregate grain is independent editorial test guidance.

## Remediation

Keep focused domain tests fast, but add a dedicated, reproducible compatible-engine suite for each material database contract. Use isolated schemas/migrations, check relevant valid and rejected mutations, and verify outcomes such as constraint errors, durable state and side effects. Test adapter mapping and integration at their genuine boundary; do not emulate full database semantics inside a fragile test double.

## Exceptions

Simple storage adapters with adequate existing integration coverage do not need redundant tests. A test double can verify caller behavior but cannot by itself certify engine-specific behavior. TE-017 covers negative-path omissions; TE-020 covers shared test state; TE-012 covers excessive mocking generally.

## Supporting publications

- [Ambler and Sadalage, _Refactoring Databases_ (2006), Chs. 1, 3–4 — DB regression tests; Ch. 11 — Introduce View (PDF pp. 295–298)](https://www.informit.com/store/refactoring-databases-evolutionary-database-design-9780321293534)
- [Vladimir Khorikov, _Unit Testing: Principles, Practices, and Patterns_ (2020), Chs. 8, 10 — Real database engine versus substitute](https://www.manning.com/books/unit-testing)
- [Bill Karwin, _SQL Antipatterns_ (2010), Ch. 24 — Diplomatic Immunity](https://www.pragprog.com/titles/bksqla/)
- [Gerard Meszaros, _xUnit Test Patterns_ (2007), Chs. 13, 25 — Database Contract and Stored Procedure Test](https://www.informit.com/store/xunit-test-patterns-refactoring-test-code-9780131495050)
