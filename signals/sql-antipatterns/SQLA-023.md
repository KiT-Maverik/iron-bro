---
id: SQLA-023
name: 'Surrogate Identity Reassigned to Fill Sequence Gaps'
summary: 'Existing surrogate keys are renumbered or retired identifiers reused merely to make the sequence contiguous, violating identity stability.'
source: ai
basis: literature-derived
categories: ['database', 'reliability']
supportingPublications:
    - title: 'Bill Karwin, SQL Antipatterns (2010), Ch. 22 — Pseudokey Neat-Freak, pp. 250–258'
      link: 'https://www.pragprog.com/titles/bksqla/'
reporter: null
---

# Surrogate Identity Reassigned to Fill Sequence Gaps

## Problem

An identifier allocation or cleanup routine treats gaps in generated primary keys as missing rows and fills them by recycling deleted keys or renumbering existing entities. The key is used as stable identity by other records, external consumers or historical reports.

## Consequences

Old references may silently resolve to different entities; audit history and cached links become misleading. Renumbering requires cascading changes and gap-filling allocation can create avoidable contention.

## Detection

Inspect key-generation and cleanup scripts for first-unused-ID selection, sequence resets or updates to surrogate keys. Trace foreign keys, external IDs, events, caches and historical reports. Confirm that references can outlive reassignment or that maintenance imposes unjustified operational cost. Gaps themselves are not defects.

## Remediation

Preserve stable surrogate identities and use database-native or otherwise concurrency-safe allocation. Use a distinct business numbering scheme or deterministic result-set row numbers when required; estimate exhaustion using actual type range and allocation rate. For a justified identity migration, maintain a verified mapping and coordinate all consumers.

## Exceptions

A closed-world migration with no surviving old references may legitimately remap IDs. Business identifiers with explicit change or reuse rules are different from meaningless surrogate keys. DB-006 covers allocation races, not semantic identity reuse; CA-023 (PR #34) covers compatibility of serialized code identifiers.

## Supporting publications

- [Bill Karwin, SQL Antipatterns (2010), Ch. 22 — Pseudokey Neat-Freak, pp. 250–258](https://www.pragprog.com/titles/bksqla/) — Pragmatic Bookshelf, first printing, ISBN 978-1-934356-55-5.
