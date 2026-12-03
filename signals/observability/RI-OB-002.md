---
id: RI-OB-002
name: 'Missing Completion of Required Scheduled Work Goes Undetected'
summary: 'A required feed or batch job can miss its expected execution window without any failure or absence alert.'
source: ai
basis: literature-derived
categories: ['observability', 'reliability']
supportingPublications:
    - title: 'Michael T. Nygard, Release It! (1st ed., 2007), Ch. 17, §17.1 (Present Status); §17.7 (Operations Database)'
      link: 'https://openlibrary.org/books/OL8592978M/Release_It%21'
reporter: null
---

# Missing Completion of Required Scheduled Work Goes Undetected

## Problem

A system reports errors _during_ scheduled work but does not track whether mandatory executions ever started, completed, processed the expected units or exceeded a deadline. A silent scheduler failure or missed feed leaves business data stale while process health remains green.

## Consequences

- Missing inventory updates, exports, synchronization or settlements remain unnoticed for days despite healthy infrastructure.
- Downstream functions continue operating on old information with no reliable indication of its age or expected update deadline.

## Detection

- Identify business-critical recurring jobs, file deliveries and feeds with actual expected frequency and completion criteria. Inspect scheduler state, start/finish/abort events, last-success time, units processed and deadline checks. Verify whether a success event means the required delivery or durable update happened, not merely that the scheduler invoked a worker.
- Simulate a missed trigger, stalled job or nominally successful run with zero required output; verify that an independent monitor detects _non-occurrence_ or incomplete results, not only thrown exceptions or job-process crashes.
- Do not demand absence alerts for optional or best-effort jobs without a stated freshness obligation; a managed scheduler may already provide effective completion monitoring.

## Remediation

- Record per-run start, failure, committed completion and processed counts against a stable job identity; publish success only after the promised delivery or data update is durable. Independently evaluate last-success age and missing runs against time-zone/holiday-aware schedules, required output and accepted grace windows.
- Alert a responsible owner with the affected business capability and safe retry/replay guidance, rather than treating process uptime as proof of batch health.

## Exceptions

- On-demand and deliberately noncritical jobs may not need a hard completion deadline; late-but-valid jobs can use configurable grace windows.

## Supporting publications

- [Michael T. Nygard, Release It! (1st ed., 2007), Ch. 17, §17.1 (Present Status); §17.7 (Operations Database)](https://openlibrary.org/books/OL8592978M/Release_It%21)
