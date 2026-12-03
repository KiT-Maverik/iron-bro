---
id: SQLA-002
name: 'Hierarchy Storage and Traversal Mismatch'
summary: 'A relational hierarchy representation cannot efficiently or correctly serve the required ancestor, descendant or subtree operations.'
source: ai
basis: literature-derived
categories: ['database', 'architecture', 'performance']
supportingPublications:
    - title: 'Bill Karwin, SQL Antipatterns (2010), Ch. 3 — Naive Trees, pp. 34–53'
      link: 'https://www.pragprog.com/titles/bksqla/'
reporter: null
---

# Hierarchy Storage and Traversal Mismatch

## Problem

The hierarchy uses a representation chosen by convention rather than its real traversal and mutation requirements. For example, an adjacency list is consumed through fixed-depth joins or repeated per-node queries despite a variable-depth contract, or nested sets are selected for a frequently reparented hierarchy.

## Consequences

Deep nodes may disappear from results; iterative traversal can impose repeated round trips or load an unnecessarily large collection; unsuitable mutation strategies amplify writes or leave inconsistent hierarchy state.

## Detection

Identify required depth, ancestor/subtree reads, reparenting and deletion semantics. Inspect recursive query support and actual plans, traversal round trips, subtree coverage and cycle/orphan handling. Confirm a reproducible missing result, broken invariant or material cost at representative depth; parent_id alone is not evidence.

## Remediation

Keep adjacency lists with suitable indexes and recursive CTEs where they meet the workload. Evaluate closure tables for frequent transitive queries, materialized paths for appropriate prefix/breadcrumb workloads, or nested sets for read-heavy stable trees. Preserve hierarchy integrity, transactionally maintain derived paths and test reparenting, deletion and cycle prevention.

## Exceptions

Shallow or bounded hierarchies, direct-parent reads and well-performing recursive queries justify adjacency lists. Path or closure storage has maintenance/storage trade-offs; a more elaborate representation is not intrinsically better.

## Supporting publications

- [Bill Karwin, SQL Antipatterns (2010), Ch. 3 — Naive Trees, pp. 34–53](https://www.pragprog.com/titles/bksqla/) — Pragmatic Bookshelf, first printing, ISBN 978-1-934356-55-5.
