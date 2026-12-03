---
id: DDIA-001
name: 'Averaged Percentiles Misrepresent Global Response-Time Distribution'
summary: 'Latency dashboards or SLO aggregators compute an overall p95/p99 by averaging per-node or per-window percentile values instead of aggregating the underlying observations.'
source: ai
basis: literature-derived
categories: ['observability', 'performance']
supportingPublications:
    - title: 'Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 1 — Describing performance; Percentiles in Practice, printed pp. 12–14'
      link: 'https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/'
reporter: null
---

# Averaged Percentiles Misrepresent Global Response-Time Distribution

## Problem

A central metrics pipeline collects p95/p99 from workers or time buckets, then applies an arithmetic or weighted average to those percentile statistics as though they were additive. Such a calculation is not the percentile of the combined request population; changes in traffic distribution can make it misleading even when every local value was computed correctly.

## Consequences

- An SLO or regression gate can pass while a materially larger group of requests experiences slow responses, or fire without a corresponding distribution change.
- Capacity decisions and release comparisons may be based on a statistic that does not represent the user-visible combined latency.

## Detection

- Inspect metric queries, monitoring-as-code, telemetry transforms and reporting jobs for `avg(p95)`, `avg(p99)`, weighted averages of node quantiles, or averaging quantiles across time buckets.
- Identify the actual quantity the output claims to represent and the aggregation boundaries; verify whether histogram buckets, compatible sketches or raw observations are merged **before** computing the desired quantile.
- Do not flag a dashboard that deliberately shows _average of individual host p95s_ and labels it accurately; the issue is a false global percentile claim.

## Remediation

- Merge compatible count/histogram distributions or mergeable quantile sketches, then calculate the global quantile at the requested window and scope.
- If raw distributions cannot be recovered, relabel the metric to describe what it really computes and avoid using it as an end-to-end latency SLO.

## Exceptions

- Per-node percentiles and explicitly named averages of per-node metrics can be operationally useful; they must not be presented as a population-level percentile.
- Approximate quantile algorithms are legitimate when their error bounds, aggregation semantics and traffic-weighting behavior meet requirements.

## Supporting publications

- [Martin Kleppmann, _Designing Data-Intensive Applications_, Sixth Early Release (July 2016), Ch. 1 — Describing performance; Percentiles in Practice, printed pp. 12–14](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/). Page labels refer to the supplied early-release PDF rather than the final 2017 edition.
