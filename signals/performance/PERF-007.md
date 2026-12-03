---
id: PERF-007
name: 'Redundant Background Requests Without Relevant State Changes'
summary: "Polling or autocomplete logic sends frequent equivalent requests while the user's relevant input and required data are unchanged."
source: ai
basis: literature-derived
categories: ['performance', 'frontend', 'backend']
supportingPublications:
    - title: 'Michael T. Nygard, Release It! (1st ed., 2007), Ch. 9, §9.3 (AJAX Overkill: Request Timing)'
      link: 'https://openlibrary.org/books/OL8592978M/Release_It%21'
reporter: null
---

# Redundant Background Requests Without Relevant State Changes

## Problem

A client schedules network calls at fixed short intervals or on every keystroke/render even when the query, relevant inputs or available remote state have not changed. Repeated calls generate traffic and backend work with no proportional user benefit.

## Consequences

- High client counts multiply inexpensive-looking calls into avoidable upstream load and connection pressure.
- Overlapping requests may deliver responses out of order, waste rendering work or contend with higher-value interactions.

## Detection

- Trace timers, effects, event handlers, request keys and cancellation behavior on live client workflows, especially autocomplete, search suggestions and status updates.
- Measure requests per user interaction and compare consecutive request parameters/results. Confirm unnecessary equivalence, in-flight overlap or an update interval disproportionate to the freshness requirement.
- Do not conclude all polling is wrong: distinguish intentional monitoring, live dashboards, heartbeats, safety-critical freshness and server push unavailable by design.

## Remediation

- Trigger on meaningful input/state changes, debounce where it improves experience, suppress equivalent in-flight queries, cancel stale results and choose refresh intervals based on explicit freshness needs.
- Use supported subscriptions/server push or invalidation-based updates only where their additional complexity is justified by measured benefits.

## Exceptions

- Deliberate bounded polling may be simpler and safer than event streams for infrequently changing data; fast autocomplete may require immediate responses when supported by request budgets.

## Supporting publications

- [Michael T. Nygard, Release It! (1st ed., 2007), Ch. 9, §9.3 (AJAX Overkill: Request Timing)](https://openlibrary.org/books/OL8592978M/Release_It%21)
