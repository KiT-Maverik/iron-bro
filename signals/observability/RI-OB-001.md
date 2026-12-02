---
id: RI-OB-001
name: "Successful-Request Latency Masks In-Flight Failures"
summary: "Latency dashboards calculate averages only from completed requests, hiding stalled or timed-out work that never reaches the sample."
source: ai
basis: literature-derived
categories: ["observability", "reliability"]
supportingPublications:
  - title: "Michael T. Nygard, Release It! (1st ed., 2007), Ch. 16, §16.6 (Vital Signs); Ch. 17, §17.1 (Perspectives)"
    link: "https://openlibrary.org/books/OL8592978M/Release_It%21"
reporter: null
---

# Successful-Request Latency Masks In-Flight Failures

## Problem
A latency metric records only successfully completed transactions or omits pending/cancelled requests. As work begins hanging, completed-request averages may remain nominal or improve while pool occupancy grows and end users experience unbounded waits.

## Consequences
- The service appears fast on a dashboard precisely when a consequential fraction of requests is hanging or timing out.
- Capacity incidents are detected late because response-time summaries do not reflect actual user-experienced errors or incomplete operations.

## Detection
- Trace metric recording points from request acceptance through terminal success, error, deadline and disconnect outcomes; inspect which outcomes enter latency statistics and which are reported separately.
- Under controlled timeouts and blocked worker/pool acquisition, compare completed-request averages with total attempts, in-flight age, abandoned/cancelled counts and end-to-end synthetic failures.
- Do not require one latency histogram to include infinite duration: a separate, effective pending-work age and timeout/error metric can give sufficient visibility. Demonstrate a real observability gap before reporting.

## Remediation
- Measure completed request latency together with attempts, success/failure/timeout rates, current in-flight counts and age, queue waits and external user-experience probes.
- Expose explicit metric semantics and verify incident dashboards/alerts detect an injected hung-request scenario.

## Exceptions
- Latency distributions limited to successful responses are useful when labeled as such and paired with outcome and saturation metrics.

## Supporting publications
- [Michael T. Nygard, Release It! (1st ed., 2007), Ch. 16, §16.6 (Vital Signs); Ch. 17, §17.1 (Perspectives)](https://openlibrary.org/books/OL8592978M/Release_It%21)
