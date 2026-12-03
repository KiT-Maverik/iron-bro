---
id: SQLA-017
name: 'Random Selection Violates Required Sampling Distribution'
summary: 'A shortcut maps random numbers to database rows in a way that systematically favors some eligible records or omits others despite an equal-chance requirement.'
source: ai
basis: literature-derived
categories: ['database', 'reliability']
supportingPublications:
    - title: 'Bill Karwin, SQL Antipatterns (2010), Ch. 16 — Random Selection, pp. 185–189'
      link: 'https://www.pragprog.com/titles/bksqla/'
reporter: null
---

# Random Selection Violates Required Sampling Distribution

## Problem

Random keys are generated over an ID range and mapped to the next existing key, or a sampling method uses offsets or storage pages without accounting for gaps, filters, changing populations or the method's distribution. The implementation promises a distribution it does not deliver.

## Consequences

Rows after large key gaps can be favored; missing keys can produce no result; some eligible records can be systematically excluded. Fair allocation or analytical sampling becomes misleading even when the query is fast.

## Detection

Identify the intended probability model (uniform rows, weighted selection or approximate sampling) and derive the mapping from random draws to eligible records. Test sparse keys, empty and filtered sets, boundary offsets and concurrent changes. For example, IDs 1, 2 and 100 with next-higher selection give ID 100 most draws. Validate distribution analytically and with representative repeated samples rather than assuming a random function implies uniform results.

## Remediation

Use a uniformly selected index into a stable eligible population, or rejection sampling over a suitable key domain with bounded cost/fallback and correct eligibility. Choose zero-based offsets from 0 through count minus one and consistent ordering/snapshot where needed; handle empty populations explicitly. Validate engine-specific sampling properties and document approximation or weighting.

## Exceptions

Weighted, approximate or intentionally biased sampling can be valid when it matches the specified goal. Dense contiguous eligible keys may make direct random key selection appropriate. SQLA-016 addresses excessive sampling cost, which is a distinct issue from distribution correctness.

## Supporting publications

- [Bill Karwin, SQL Antipatterns (2010), Ch. 16 — Random Selection, pp. 185–189](https://www.pragprog.com/titles/bksqla/) — Pragmatic Bookshelf, first printing, ISBN 978-1-934356-55-5.
