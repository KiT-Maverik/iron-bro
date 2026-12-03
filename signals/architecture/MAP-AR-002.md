---
id: MAP-AR-002
name: 'Reporting Bypasses Service Data Ownership'
summary: 'A reporting or analytics component reads private operational tables owned by other services and becomes coupled to their implementation schemas.'
source: ai
basis: literature-derived
categories: ['architecture', 'database', 'data-engineering']
architectureStyles: ['microservices']
supportingPublications:
    - title: 'Mark Richards, Microservices AntiPatterns and Pitfalls (1st ed., 2016), Ch. 4 — Reach-in Reporting AntiPattern, Issues with Microservices Reporting (pp. 19–22)'
      link: 'https://www.oreilly.com/library/view/microservices-antipatterns-and/9781492042716/'
reporter: null
---

# Reporting Bypasses Service Data Ownership

## Problem

A reporting service, ETL job or analytics query connects directly to other services' private operational databases and joins or extracts their internal tables without an intentionally published data contract. Changes to a service's private schema now require coordinated changes to the report pipeline, defeating the claimed data ownership boundary.

## Consequences

- Schema refactoring in one service breaks reports or imposes cross-team release coordination.
- Reporting credentials and queries expand access to operational data and can interfere with its workload.
- Ownership, retention and semantic definitions drift between operational and reporting systems.

## Detection

- Inspect reporting/ETL connections, SQL queries, warehouse ingestion jobs, credentials, ORM clients and schema grants. Map each accessed table to its owning service and determine whether the integration uses a documented, versioned data contract or internal storage details.
- Look for cross-service joins on operational tables, report breakages after private-schema changes and migrations coordinated with report consumers. Establish whether direct reads are a deliberate published interface rather than accidental reach-in.
- Distinguish independent reporting databases, explicitly exported views, and CDC streams or shared datasets with **governed consumer-facing contracts** from brittle reach-in access. Raw change streams that expose private table layouts can reproduce the same schema coupling even though transport is asynchronous. Do not call all database reads across processes an antipattern.

**Canonical overlap selection:** RI-AR-001 is the broader cross-system database-ownership defect, covering operational reads **and writes**, with writes potentially bypassing domain validation. Prefer MAP-AR-002 when the observed coupling is specifically a reporting/ETL/analytics read path that treats a service's internal schema or raw CDC layout as its permanent reporting contract and requires an explicit publication/freshness/evolution boundary. If the only proof is one private-table read and both records propose the same owner-provided contract, report **one finding**, normally this more specific reporting signal. Prefer RI-AR-001 for direct cross-service operational writes or other non-reporting integrations. A governed reporting view, maintained export or owned shared schema is not a defect merely because it uses SQL.

## Remediation

Make data publication an explicit responsibility of the owning service or data platform: versioned events, a contract-governed CDC feed, supported export views, a data pump or a purpose-built read model can decouple reporting consumers from private tables. A CDC connector alone does not create a stable contract when it simply mirrors private tables. Define data semantics, access controls, freshness expectations, replay/backfill, reconciliation and schema evolution. Prefer a proportional solution rather than automatically requiring an event broker.

## Exceptions

A deliberately shared database architecture, jointly owned schema, sanctioned analytics replica or contract-governed read view can be appropriate when service independence is not a requirement or the coupling is accepted. Critical low-latency reporting may require a specialized consistently maintained read path; a naive event projection is not automatically sufficient.

## Supporting publications

- [Mark Richards, _Microservices AntiPatterns and Pitfalls_ (1st ed., 2016), Ch. 4 — Reach-in Reporting AntiPattern, Issues with Microservices Reporting (pp. 19–22)](https://www.oreilly.com/library/view/microservices-antipatterns-and/9781492042716/)
