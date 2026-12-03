---
id: RI-TE-002
name: 'Load Tests Omit Non-Cooperative Production Request Patterns'
summary: 'Performance tests model compliant browsing but omit credible cookie-less, repeated, invalid or automated traffic that changes resource usage.'
source: ai
basis: literature-derived
categories: ['testing', 'performance', 'reliability']
supportingPublications:
    - title: 'Michael T. Nygard, Release It! (1st ed., 2007), Ch. 7, §§7.3–7.5 (Load Testing; Murder by the Masses; The Testing Gap); Ch. 8, §§8.1–8.2'
      link: 'https://openlibrary.org/books/OL8592978M/Release_It%21'
reporter: null
---

# Load Tests Omit Non-Cooperative Production Request Patterns

## Problem

Load scripts use valid links, successful responses, persistent cookies and a narrow user journey distribution. Real public traffic also includes crawlers, bots, outdated links, repeated reloads, missing/invalid cookies and atypical expensive operations. A system may pass the scripted session or concurrency target while the mixed workload exhausts session memory, connection pools or other shared resources.

## Consequences

- Production launch fails at traffic levels far below the tested 'concurrent-user' count despite a successful load test.
- Capacity calculations based on virtual-user/session counts mask the actual transaction mix, request rate, lifetime and resource amplification.

## Detection

- Inspect load-test scripts, load generators and representative telemetry for traffic mix, think times, conversion rates, error/404 paths, session-cookie behavior and repeated requests.
- Verify whether controlled tests exercise relevant noncompliant traffic alongside normal traffic, and assert not only mean response time but overload recovery, session/resource growth and tail latency.
- Do not demand arbitrary hostile load on every system; confirm that the entry point is publicly reachable or the abnormal traffic is credible given clients and requirements. This differs from RI-TE-001, which focuses on transport/protocol fault injection, and TE-021, which addresses fixture contract completeness.

## Remediation

- Add a proportionate noise/adversarial workload profile drawn from logs, threat models or documented client populations; combine browser-like users with realistic bad URLs, missing cookies, crawler patterns and bursts.
- Measure endpoint rates, transaction mix, session creation/retention, queue and pool behavior; test graceful degradation and recovery with realistic safe bounds.

## Exceptions

- Narrow trusted batch/service consumers may never encounter browsers or bots. Synthetic worst-case floods should not be mistaken for expected business capacity targets.

## Supporting publications

- [Michael T. Nygard, Release It! (1st ed., 2007), Ch. 7, §§7.3–7.5 (Load Testing; Murder by the Masses; The Testing Gap); Ch. 8, §§8.1–8.2](https://openlibrary.org/books/OL8592978M/Release_It%21)
