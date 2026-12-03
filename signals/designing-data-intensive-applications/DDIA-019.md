---
id: DDIA-019
name: 'Elapsed-Time Logic Uses Adjustable Wall-Clock Timestamps'
summary: 'A timeout, lease duration or latency measurement subtracts time-of-day readings that may jump backwards or forwards under clock synchronization.'
source: ai
basis: literature-derived
categories: ['reliability', 'backend', 'performance']
supportingPublications:
    - title: 'Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 8 — Unreliable Clocks; Monotonic vs. time-of-day clocks, printed pp. 278–280'
      link: 'https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/'
reporter: null
---

# Elapsed-Time Logic Uses Adjustable Wall-Clock Timestamps

## Problem

A process measures an interval using calendar/system time instead of a monotonic duration source. NTP steps, manual corrections or host clock changes can make the measured elapsed time negative or unexpectedly large, invalidating time-based control decisions.

## Consequences

- Deadlines may expire early or never, making request cancellation, scheduling or resource cleanup unpredictable.
- Latency and duration measurements may corrupt SLO data or mask hangs.

## Detection

- Inspect duration/deadline calculations for repeated calls to adjustable system time, conversions between monotonic and epoch clocks, and cross-host subtraction.
- Inject a wall-clock step forward and backward while the process is running; verify that a timeout still triggers after the intended elapsed interval.
- Distinguish absolute calendar scheduling and persisted timestamps (which often require wall-clock time) from _elapsed-duration_ measurement; check language/runtime guarantees.

## Remediation

- Use the runtime's monotonic clock or steady-time deadline facilities for intervals and timeouts; convert to wall time only for display or durable absolute scheduling where appropriate.
- Keep monotonic timestamps local to their clock domain; do not compare raw monotonic readings across unrelated hosts.

## Exceptions

- Absolute expiration times or legally defined calendar events legitimately require civil/UTC time and explicit clock-accuracy assumptions.
- Some deadline implementations already use a monotonic source internally even if the calling API accepts a relative duration.

## Supporting publications

- [Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 8 — Unreliable Clocks; Monotonic vs. time-of-day clocks, printed pp. 278–280](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/) — Section and pages refer to the supplied 2016 early release rather than the 2017 final edition.
