---
id: DDIA-002
name: 'Closed-Loop Load Generation Conceals Queueing Under Overload'
summary: 'A load-test harness waits for each prior response before generating more work while claiming to model an independent arrival rate, understating queues and tail latency.'
source: ai
basis: literature-derived
categories: ['testing', 'performance', 'reliability']
supportingPublications:
    - title: 'Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 1 — Describing performance, printed pp. 13–14'
      link: 'https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/'
reporter: null
---

# Closed-Loop Load Generation Conceals Queueing Under Overload

## Problem

A benchmark intends to measure behavior under a specified incoming request rate but its client loop generates a new request only when the last request returns. As the server slows, the generator also slows, reducing offered load exactly when saturation should be exercised. Response-time samples omit waiting that independent real-world arrivals would experience.

## Consequences

- Throughput and p99 estimates can look stable during saturation while requests would queue or time out at the intended arrival rate.
- Regressions involving head-of-line blocking and admission control may remain undetected until production.

## Detection

- Read load-test code and settings: are inter-arrival times fixed or sampled independently, or is each new request contingent on prior completion?
- Compare scheduled and actual request-start timestamps and offered-rate histograms during induced slowdown; verify whether lateness is measured or corrected rather than silently dropping scheduled arrivals.
- Check the test's stated goal. A deliberately concurrency-limited, closed-loop benchmark is not necessarily invalid; it becomes a signal when interpreted as an independent-arrival capacity test.

## Remediation

- Use an open-loop or appropriately arrival-rate-driven generator with measured scheduling lag and representative burst distributions.
- Record offered rate, completed rate, errors, queue/timeout delays and response-time histograms separately; disclose generator resource limits and validate with controlled overload.

## Exceptions

- Closed-loop clients and fixed-concurrency benchmarks are valid for measuring that _specific_ workload or a user think-time scenario.
- Not every application receives independent arrivals; select the arrival model based on real system behavior and test objective.

## Supporting publications

- [Martin Kleppmann, _Designing Data-Intensive Applications_, Sixth Early Release (July 2016), Ch. 1 — Describing performance, printed pp. 13–14](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/). Page labels refer to the supplied early-release PDF rather than the final 2017 edition.
