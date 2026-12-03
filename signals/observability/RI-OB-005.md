---
id: RI-OB-005
name: 'Critical Runtime State Changes Are Not Observable'
summary: 'A circuit breaker, connector or processing mode can change operational state without a durable or queryable transition event.'
source: ai
basis: literature-derived
categories: ['observability', 'reliability']
supportingPublications:
    - title: 'Dan Bergh Johnsson et al., Secure by Design (2019), Ch. 8 §8.3.5, pp. 209–210'
      link: 'https://www.manning.com/books/secure-by-design'
    - title: 'Michael T. Nygard, Release It! (1st ed., 2007), Ch. 17, §§17.1 (Present Status), 17.4 (Final Notes), 17.7 (Operations Database)'
      link: 'https://openlibrary.org/books/OL8592978M/Release_It%21'
reporter: null
---

# Critical Runtime State Changes Are Not Observable

## Problem

A component changes from enabled to disabled, healthy to degraded, or breaker closed to open, but publishes neither a reliable status metric nor an event describing the transition. Its current state and the reason it changed are unavailable to operating teams after the fact.

## Consequences

- Incidents cannot be correlated to the moment a dependency or feature was disabled or reenabled.
- Operators may conclude a feature is healthy while its circuit is deliberately cut off or held in manual override.

## Detection

**Runtime feature-toggle audit (Secure by Design, Chapter 8):** For production toggles that change access, exposure or critical behavior, inspect effective state and change history: who or what changed the flag, when, and to which value. Verify equivalent audit records from a managed flag provider before concluding that a new application log is needed. Purely decorative toggles are not automatically critical state transitions.

- Identify critical state machines and operational overrides, then examine how their active state and meaningful transitions reach metrics, logs, events or administrative views.
- Trigger or simulate a state transition and verify that the current value, timestamp and useful reason remain observable through the monitoring/diagnostic interfaces.
- A state already exposed with sufficient events/metrics does not require a redundant log line; focus on the missing ability to distinguish transitions and operator-controlled degraded modes.

## Remediation

- Publish bounded, structured state transitions and current-state metrics with component identity and reason classification; make manual overrides visible and auditable.
- Preserve transition history long enough for incident analysis and ensure sensitive operational controls are access-restricted.

## Exceptions

- Purely internal short-lived state that cannot affect service operations may not need production instrumentation.

## Supporting publications

- [Michael T. Nygard, Release It! (1st ed., 2007), Ch. 17, §§17.1 (Present Status), 17.4 (Final Notes), 17.7 (Operations Database)](https://openlibrary.org/books/OL8592978M/Release_It%21)
