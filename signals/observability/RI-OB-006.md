---
id: RI-OB-006
name: 'In-Process-Only Health Monitoring Misses Dead or Hung Instances'
summary: 'A critical instance is assessed only by telemetry it emits itself, so death or deadlock causes silence rather than a detected failure.'
source: ai
basis: literature-derived
categories: ['observability', 'reliability']
supportingPublications:
    - title: 'Michael T. Nygard, Release It! (1st ed., 2007), Ch. 17, §17.5 (Monitoring Systems)'
      link: 'https://openlibrary.org/books/OL8592978M/Release_It%21'
reporter: null
---

# In-Process-Only Health Monitoring Misses Dead or Hung Instances

## Problem

An application's own logger or internal metrics process is the sole detector of its liveness. If the process terminates, hangs or loses connectivity, it cannot report its own failure, while the monitoring system may continue showing stale green state.

## Consequences

- Crashes, full deadlocks and host loss can remain invisible until users report failures.
- Last-known health values are treated as current despite lack of fresh observations.

## Detection

- Map which independent actor checks liveness, request completion and telemetry freshness. Test the process terminating or becoming nonresponsive without a final log message.
- Check external heartbeats, active probes, missing-data/staleness logic and agent/host-loss alerts; validate the observation channel is not assumed to be reliable after a process failure.
- Do not require a specific external monitoring vendor or per-node agent when a managed platform or external synthetic check already detects the same failure.

## Remediation

- Use externally evaluated heartbeat/health probes or platform-level process monitoring with explicit stale-data handling and recovery ownership.
- Differentiate no telemetry received, transport failures and the application's own reported degraded state; test silent termination and hang scenarios.

## Exceptions

- A noncritical batch process may rely on scheduler exit status and durable job logs rather than continuous external heartbeat; the required monitoring frequency depends on recovery objectives.

## Supporting publications

- [Michael T. Nygard, Release It! (1st ed., 2007), Ch. 17, §17.5 (Monitoring Systems)](https://openlibrary.org/books/OL8592978M/Release_It%21)
