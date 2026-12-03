---
id: SQLA-018
name: 'Substring Matching Used as Full-Text Search'
summary: 'A search feature relies on substring predicates despite requiring word-aware matching, ranking, or scalable text retrieval.'
source: ai
basis: literature-derived
categories: ['database', 'performance', 'architecture']
supportingPublications:
    - title: 'Bill Karwin, SQL Antipatterns (2010), Ch. 17 — Poor Man’s Search Engine, pp. 190–203'
      link: 'https://www.pragprog.com/titles/bksqla/'
reporter: null
---

# Substring Matching Used as Full-Text Search

## Problem

An application uses leading-wildcard LIKE or regular-expression scans as its primary full-text search mechanism, although the product expects meaningful word matching, morphology, relevance ranking or scalable search across a growing corpus.

## Consequences

Substring matches may include irrelevant words or miss inflected forms; repeated text scans can impose unacceptable latency and resource usage. Ad hoc pattern combinations become hard to maintain.

## Detection

Identify user-facing search paths and their expected search semantics. Inspect generated predicates, index types, plans and representative corpus size. Compare matches for word boundaries, inflections, punctuation, language and multi-term queries against expected results; measure latency at realistic growth. A wildcard predicate alone is not a defect.

## Remediation

Use an engine-supported full-text index with appropriate tokenization, language configuration and ranking, or a dedicated search service if requirements justify it. For literal substring search, evaluate a suitable specialized index such as a trigram index where supported. Maintain index freshness, authorization filters and deletion semantics. Test relevance and performance before replacing the implementation.

## Exceptions

Small or infrequently searched datasets, admin diagnostics and literal substring searches may be well served by simple patterns. Specialized search services impose operational and consistency costs. DB-005 covers actual access-plan inefficiency; avoid a duplicate finding for the same scan.

## Supporting publications

- [Bill Karwin, SQL Antipatterns (2010), Ch. 17 — Poor Man’s Search Engine, pp. 190–203](https://www.pragprog.com/titles/bksqla/) — Pragmatic Bookshelf, first printing, ISBN 978-1-934356-55-5.
