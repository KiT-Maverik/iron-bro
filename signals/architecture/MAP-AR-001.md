---
id: MAP-AR-001
name: 'Premature Coupling of Service Extraction and Data Migration'
summary: 'A monolith is decomposed into tentative services and their persistent data is relocated at the same time, making later boundary corrections require avoidable repeated migrations.'
source: ai
basis: literature-derived
categories: ['architecture', 'database']
architectureStyles: ['microservices']
supportingPublications:
    - title: 'Mark Richards, Microservices AntiPatterns and Pitfalls (1st ed., 2016), Ch. 1 — Data-Driven Migration AntiPattern, Too Many Data Migrations and Functionality First, Data Last (pp. 1–6)'
      link: 'https://www.oreilly.com/library/view/microservices-antipatterns-and/9781492042716/'
reporter: null
---

# Premature Coupling of Service Extraction and Data Migration

## Problem

During incremental extraction of a monolith, service responsibilities are still being discovered, but the migration process immediately partitions or relocates the corresponding persistent data. If tentative services are then split or consolidated, the same records, ownership constraints and references must be moved or rewritten again. The problem is **unnecessary repeated high-risk data migration driven by unvalidated service boundaries**, not the mere use of databases per service.

## Consequences

- Repeated backfills, dual-write windows and referential-integrity changes enlarge the risk of missing, duplicated or inconsistent data.
- Service-boundary experiments become slow and expensive because each revision requires a coordinated schema and data cutover.
- Integration and rollback complexity can dominate the incremental migration effort.

## Detection

- Inspect the monolith-extraction plan, service/module boundaries, migration scripts, data-ownership documentation and changed schema/replication contracts. Establish that the data move is part of an evolving service split, rather than a stable agreed domain boundary.
- Trace whether service boundaries have already required multiple data reallocations or are expected to change while the associated data has no independent continuity strategy.
- Look for evidence that responsibilities, consumers and transaction ownership are still unsettled, then compare the cost of the proposed early data isolation with its operational or regulatory benefits. A single migration or a service owning its data is **not** by itself an issue.
- If the plan or domain evolution is not repository-visible, ask for it instead of inferring an error from separate databases.

## Remediation

Where the boundary is genuinely provisional, first extract cohesive functionality behind an explicit contract, use a controlled transitional data-access boundary, and finalize data ownership after observing actual responsibilities and dependencies. Plan eventual independent storage using verified backfills, read/write cutover, reconciliation, rollback and schema compatibility; avoid indefinite ungoverned shared-table writes. If the data boundary is already stable or immediate isolation is required, migrate it together with functionality and mitigate cutover risk rather than delaying by rule.

## Exceptions

A confirmed bounded context, strict tenancy or security isolation, independent scaling, regulatory partitioning, or a small low-risk migration may justify moving data immediately. Temporary shared storage is itself a trade-off: it couples releases to schema changes and must have clear owners, limits and an exit plan.

## Supporting publications

- [Mark Richards, _Microservices AntiPatterns and Pitfalls_ (1st ed., 2016), Ch. 1 — Data-Driven Migration AntiPattern, Too Many Data Migrations and Functionality First, Data Last (pp. 1–6)](https://www.oreilly.com/library/view/microservices-antipatterns-and/9781492042716/)
