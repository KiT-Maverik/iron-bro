---
id: RG-RT-009
name: 'Association Direction Misaligned with Usage'
summary: 'Object relationships use an unnecessary or missing navigation direction relative to real consumers.'
source: ai
categories: ['architecture', 'code-quality']
architectureStyles: ['agnostic']
languages: ['agnostic']
frameworks: ['agnostic']
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 24 §24.3 p. 577 — align navigation direction with actual usage'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
    - title: 'Refactoring.Guru — Change Unidirectional Association to Bidirectional'
      link: https://refactoring.guru/change-unidirectional-association-to-bidirectional
    - title: 'Refactoring.Guru — Change Bidirectional Association to Unidirectional'
      link: https://refactoring.guru/change-bidirectional-association-to-unidirectional
reporter: null
---

# Association Direction Misaligned with Usage

## Problem

Object relationships expose or maintain navigation inconsistent with real use. A frequently required reverse lookup may be reconstructed through costly scans, while an unused reverse reference may add synchronization obligations. **Neither usage frequency nor two-way navigation alone requires a persistent bidirectional link.**

## Consequences

Missing navigation causes duplicate scans; redundant reverse links add synchronization and ownership complexity.

## Detection

Identify concrete read paths, association updates and owner boundaries. Measure whether reverse lookups are expensive at expected scale and whether an index, query or derived projection already solves them. For bidirectional references, inspect all creation, replacement and deletion paths for inconsistency or reference cycles; verify that callers truly need both directions.

## Remediation

If bidirectional state is justified, establish one coordinated update mechanism and tests for add/remove/reparent operations. Otherwise, use a query/index, derived lookup, ID reference or unidirectional relationship to avoid duplicated mutable state. Evaluate ORM fetching, database constraints, serialization and lifecycle semantics before changing association direction.

## Exceptions

Graph models, ORM navigations, indexed stores and read models often intentionally support multiple traversal directions without keeping two independently mutable fields. Do not introduce redundant mutable reverse pointers merely to avoid an inexpensive lookup.
