---
id: SQLA-027
name: 'Required Result Ordering Relies on Implicit Row Order'
summary: 'A query consumer assumes a stable first row or meaningful ordering although the query does not establish that order.'
source: ai
basis: literature-derived
categories: ['database', 'reliability']
supportingPublications:
    - title: 'Bill Karwin, SQL Antipatterns (2010), Appendix A — Rules of Normalization, pp. 295–296; Ch. 22, pp. 254–255'
      link: 'https://www.pragprog.com/titles/bksqla/'
reporter: null
---

# Required Result Ordering Relies on Implicit Row Order

## Problem

Code treats physical storage order, insertion order or incidental index traversal as the order of a relational query result. A first/last selection, ordered export or other sequence-sensitive operation lacks an explicit order that satisfies its contract.

## Consequences

Plan changes, indexes and maintenance can alter the selected row or ordering without any business-data change; tests on a small database can conceal nondeterminism.

## Detection

Inspect queries and ORM operations consumed by order-sensitive code, especially first/last, limit, exports and comparisons. Determine the required ordering and tie behavior. Check actual generated ORDER BY, not just model declaration order; confirm that unspecified or tied order can affect the result.

## Remediation

Specify the required ordering and a stable tie-breaker when a total order is required; model business sequence explicitly rather than relying on surrogate identity. Use suitable indexes where workload justifies them. Test equal sort keys and insertion orders.

## Exceptions

Unordered sets and arbitrary representative selections may not require ordering. A unique-result query does not require ordering. API-002 (PR #42) is the narrower pagination signal; avoid reporting both for the same issue.

## Supporting publications

- [Bill Karwin, SQL Antipatterns (2010), Appendix A — Rules of Normalization, pp. 295–296; Ch. 22, pp. 254–255](https://www.pragprog.com/titles/bksqla/) — Pragmatic Bookshelf, first printing, ISBN 978-1-934356-55-5.
