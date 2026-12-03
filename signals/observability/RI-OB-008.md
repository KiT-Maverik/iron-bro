---
id: RI-OB-008
name: 'Capacity-Critical Resource Saturation Lacks Diagnostic Metrics'
summary: 'A service can exhaust worker or connection-pool capacity without exposing usage, backlog, wait time or saturation evidence.'
source: ai
basis: literature-derived
categories: ['observability', 'reliability']
supportingPublications:
    - title: 'Michael T. Nygard, Release It! (1st ed., 2007), Ch. 16, §§16.6–16.7 (Vital Signs; Diagnostic Tests); Ch. 17, §17.1 (Present Status)'
      link: 'https://openlibrary.org/books/OL8592978M/Release_It%21'
reporter: null
---

# Capacity-Critical Resource Saturation Lacks Diagnostic Metrics

## Problem

Critical bounded resources such as workers, connections or dispatch queues are opaque in production. A service provides aggregate CPU and memory measurements but no visibility into active versus available resources, pending work, wait duration or hard capacity failures.

## Consequences

- High request latency with low CPU can be misdiagnosed as an idle/healthy service instead of threads waiting on a resource pool.
- Teams may increase the wrong resources, miss exhausted backend dependencies or resort to emergency thread dumps before identifying the bottleneck.

## Detection

- Enumerate production-critical resource pools and throttles, then check available metrics or diagnostic APIs for active/in-use, maximum, queued, rejected, timed-out and wait-duration information.
- Under controlled contention, confirm the monitoring view distinguishes saturated pools and idle processing capacity; do not infer unobservable state solely because a custom metric name is missing if framework telemetry covers it.
- Distinguish this from REL-002 (unbounded pool waiting): a correctly bounded pool may still be an opaque operational bottleneck.

## Remediation

- Expose accurate bounded gauges/counters/histograms for pool occupancy, queue age, acquisition failures, rejections and connection wait times using established instrumentation.
- Tie saturation to dependency and business outcomes in dashboards and controlled fault tests; bound metric cardinality and avoid leaking tenant-sensitive labels.

## Exceptions

- Tiny or noncritical fixed resources with inherent platform visibility may not need bespoke metrics; use existing standardized telemetry where available.

## Supporting publications

- [Michael T. Nygard, Release It! (1st ed., 2007), Ch. 16, §§16.6–16.7 (Vital Signs; Diagnostic Tests); Ch. 17, §17.1 (Present Status)](https://openlibrary.org/books/OL8592978M/Release_It%21)
