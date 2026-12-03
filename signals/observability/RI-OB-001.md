---
id: RI-OB-001
name: 'Completed-Request Latency Masks Stalled Work'
summary: 'Latency computed from completed requests can look healthy while stalled operations accumulate outside the sample.'
source: ai
basis: literature-derived
categories: ['observability', 'reliability']
supportingPublications:
    - title: 'Michael T. Nygard, Release It! (1st ed., 2007), Ch. 16, §16.6 (Vital Signs); Ch. 17, §17.1 (Perspectives)'
      link: 'https://openlibrary.org/books/OL8592978M/Release_It%21'
reporter: null
---

# Completed-Request Latency Masks Stalled Work

## Problem

Latency dashboards aggregate durations for terminal responses, possibly including both successes and errors, while requests still waiting for resources or dependencies have no completion sample. As unfinished work accumulates, completed-request averages can stay normal or improve despite growing queue age, capacity exhaustion and customer-visible timeouts.

## Consequences

- The service appears fast on a dashboard precisely when a consequential fraction of requests is hanging or timing out.
- Capacity incidents are detected late because response-time summaries do not reflect actual user-experienced errors or incomplete operations.

## Detection

- Trace metric recording points from request acceptance through terminal success, error, deadline and disconnect outcomes; inspect which outcomes enter latency statistics and which are reported separately.
- In a controlled stalled-dependency or exhausted-pool test, compare latency distributions for completed successes _and errors_ with accepted requests, outstanding count/age, deadline failures, cancellations and synthetic end-to-end outcomes. Confirm whether timeouts are counted at their actual terminal boundary.
- Do not require one latency histogram to include infinite duration: a separate, effective pending-work age and timeout/error metric can give sufficient visibility. Demonstrate a real observability gap before reporting.

## Remediation

- Measure completed request latency together with attempts, success/failure/timeout rates, current in-flight counts and age, queue waits and external user-experience probes.
- Expose explicit metric semantics and verify incident dashboards/alerts detect an injected hung-request scenario.

## Exceptions

- Latency distributions for completed or successful requests remain useful when explicitly labeled and paired with effective failure, backlog and oldest-in-flight indicators.

## Supporting publications

- [Michael T. Nygard, Release It! (1st ed., 2007), Ch. 16, §16.6 (Vital Signs); Ch. 17, §17.1 (Perspectives)](https://openlibrary.org/books/OL8592978M/Release_It%21)
