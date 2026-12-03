---
id: MAP-AR-003
name: 'Large Reports Require Synchronous Fan-Out to Operational Services'
summary: 'Analytical requests synchronously fetch and aggregate substantial data from multiple operational service APIs without a justified latency, load or freshness model.'
source: ai
basis: literature-derived
categories: ['architecture', 'performance', 'data-engineering']
architectureStyles: ['microservices']
supportingPublications:
    - title: 'Mark Richards, Microservices AntiPatterns and Pitfalls (1st ed., 2016), Ch. 4 — Reach-in Reporting AntiPattern, Issues with Microservices Reporting and Asynchronous Event Pushing (pp. 19–24)'
      link: 'https://www.oreilly.com/library/view/microservices-antipatterns-and/9781492042716/'
reporter: null
---

# Large Reports Require Synchronous Fan-Out to Operational Services

## Problem

A report is produced by live calls to many operational services, often retrieving large entity collections and joining/aggregating them inside the reporting request. Even where this respects private database boundaries, the report's freshness, payload, latency and availability become coupled to every queried operational API. This signal is about **analytics/read-model topology**, not ordinary bounded API composition.

## Consequences

- Complex reports encounter large payloads, slow tail latency, timeouts and partial-result ambiguity.
- Repeated full scans burden operational services and can disrupt user-facing workloads.
- A report's availability falls when any required operational service is unavailable.

## Detection

- Trace a representative report from trigger through service calls and aggregation logic. Inspect fan-out, pagination, extraction size, timing, concurrency, caching and consistency/freshness assumptions under realistic data volumes. For cross-service joins, verify whether the report promises a coherent point-in-time view but actually combines independently changing snapshots; inspect watermark/as-of semantics rather than assuming the most recent response from each service is consistent.
- Determine whether report requests repeatedly perform expensive broad queries against live services, whether failures are handled coherently, and whether a bounded/reporting-specific projection would reduce real risk.
- Check if the same synchronous fan-out is already covered as an ordinary chatty request under AR-032; do not issue both findings for the same underlying request path. Distinguish occasional small administrative reports and intentional on-demand consistency reads from high-volume analytics.
- If latency, traffic and dataset size are unknown, identify a hypothesis rather than claiming measured degradation.

## Remediation

For consequential or recurring analytics, consider a reporting-owned materialized read model populated via documented incremental events, CDC, published exports or scheduled bounded batches. Choose based on freshness, ownership and consistency requirements; define report completeness, as-of/watermark semantics and acceptable ingestion lag, with retries/replay, deduplication, reconciliation and observability. A materialized view is not automatically correct if consumers cannot distinguish stale or incomplete data. Where live queries remain appropriate, bound size and concurrency, cache where valid and define explicit partial/failure semantics.

## Exceptions

Small bounded reports, low-frequency diagnostics, genuinely real-time queries with strict freshness needs and well-provisioned parallel reads may justify synchronous access. Event-driven publication introduces its own complexity and eventual-consistency trade-offs, and is not universally preferable to batch exports or carefully bounded API calls.

## Supporting publications

- [Mark Richards, _Microservices AntiPatterns and Pitfalls_ (1st ed., 2016), Ch. 4 — Reach-in Reporting AntiPattern, Issues with Microservices Reporting and Asynchronous Event Pushing (pp. 19–24)](https://www.oreilly.com/library/view/microservices-antipatterns-and/9781492042716/)
