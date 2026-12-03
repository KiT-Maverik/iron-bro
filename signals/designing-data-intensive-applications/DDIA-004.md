---
id: DDIA-004
name: 'Analytical Scan Workload Starves Latency-Sensitive Transactions'
summary: 'Large reporting scans and interactive transactional queries share unprotected compute, memory or I/O capacity despite materially different service objectives.'
source: ai
basis: literature-derived
categories: ['database', 'performance', 'architecture']
supportingPublications:
    - title: 'Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 3 — Transaction Processing or Analytics?; Data warehousing, printed pp. 87–91'
      link: 'https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/'
reporter: null
---

# Analytical Scan Workload Starves Latency-Sensitive Transactions

## Problem

An architecture routes resource-intensive full-dataset aggregation or reporting jobs to the same bounded database resources used by latency-sensitive online transactions without workload controls or isolation that meet the system's requirements. The issue is not SQL aggregation itself but unprotected contention between unlike access patterns.

## Consequences

- Batch scans, sorts and index/cache churn can increase transaction latency or exhaust database pools and I/O throughput.
- Availability of online operations may become dependent on the schedule and size of analytics jobs.

## Detection

- Trace report/job connections, scheduled SQL, data source configuration and online request dependencies to their actual database cluster and resource pools.
- Verify material workload size and latency expectations; inspect query plans, resource-group quotas, read replicas, scheduling windows, limits and observed contention.
- Do not infer an incident merely because a small application uses one database for both OLTP and reports. Check whether the competing workload is large and relevant.
- REL-004 covers general shared-capacity failure domains. Prefer this record only for the specific OLAP/OLTP query-and-storage mismatch; report the same capacity incident once, not as two separate findings.

## Remediation

- Apply measured workload isolation: resource pools/quotas, off-peak scheduling, bounded queries, dedicated analytical replicas or an analytical store/ETL when justified.
- Specify acceptable data freshness for derived reporting copies and verify online latency before and after changing topology.

## Exceptions

- Small bounded reporting queries and deployments with sufficient isolation or headroom are not defects.
- A separate warehouse is an option, not a mandatory architecture or an automatic improvement for small systems.

## Supporting publications

- [Martin Kleppmann, _Designing Data-Intensive Applications_, Sixth Early Release (July 2016), Ch. 3 — Transaction Processing or Analytics?; Data warehousing, printed pp. 87–91](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/). Page labels refer to the supplied early-release PDF rather than the final 2017 edition.
