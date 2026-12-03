---
id: SQLA-013
name: 'SQL Predicates Ignore Unknown-Value Semantics'
summary: 'Nullable operands are handled as ordinary two-valued expressions, causing filtering, calculations or joins to violate the intended missing-value contract.'
source: ai
basis: literature-derived
categories: ['database', 'reliability']
supportingPublications:
    - title: 'Bill Karwin, SQL Antipatterns (2010), Ch. 14 — Fear of the Unknown, pp. 162–172'
      link: 'https://www.pragprog.com/titles/bksqla/'
reporter: null
---

# SQL Predicates Ignore Unknown-Value Semantics

## Problem

SQL expressions treat NULL as zero, false, an empty string, or an ordinary comparable value. Equality/inequality against NULL, negated predicates over nullable fields, nullable bind parameters or scalar operations can produce UNKNOWN or NULL where code expects a Boolean or concrete result.

## Consequences

Rows can silently disappear from filters or reports; concatenated text or numeric expressions can become NULL; totals and application decisions may no longer represent the intended population.

## Detection

Inspect column nullability, outer joins, generated SQL and bound parameters. Build representative rows covering NULL and ordinary values and compare predicate inclusion, arithmetic, aggregates and display output with the domain contract. Check whether negation is intended as a true complement. Use the target engine's actual semantics; not every nullable predicate is incorrect.

## Remediation

Express missing-value tests with IS NULL/IS NOT NULL and null-safe comparison or explicit predicates when required. Use COALESCE only where a specific replacement is semantically valid; distinguish zero from unknown in aggregates. Test nullable parameters, outer-join rows and absent values. Enforce NOT NULL only where the domain requires presence.

## Exceptions

Excluding unknown values may be intended; NULL propagation may be correct when the result cannot be determined. Some engines or functions have different null-handling behavior. Do not automatically replace all NULLs with defaults.

## Supporting publications

- [Bill Karwin, SQL Antipatterns (2010), Ch. 14 — Fear of the Unknown, pp. 162–172](https://www.pragprog.com/titles/bksqla/) — Pragmatic Bookshelf, first printing, ISBN 978-1-934356-55-5.
