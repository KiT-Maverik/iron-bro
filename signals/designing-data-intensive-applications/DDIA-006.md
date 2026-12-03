---
id: DDIA-006
name: "Replica Switching Reverses a Client's Observed State"
summary: 'Successive reads by one client can move from a newer replica to an older one, making previously visible committed data disappear despite a monotonic-read requirement.'
source: ai
basis: literature-derived
categories: ['database', 'reliability', 'backend']
supportingPublications:
    - title: 'Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 5 — Problems With Replication Lag; Monotonic reads, printed pp. 158–159'
      link: 'https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/'
reporter: null
---

# Replica Switching Reverses a Client's Observed State

## Problem

When a client reads replicated state across asynchronously updated followers without any lower-bound version or session consistency, a later read can return an _older_ snapshot than an earlier one. Unlike read-your-writes, this anomaly may affect a user who did not produce the write.

## Consequences

- Users can see an existing message or completed operation disappear and then reappear after another request.
- A workflow that uses observed state for follow-up decisions may incorrectly repeat work or skip a step.

## Detection

- Trace follower selection across consecutive reads by one client or session and check whether newer-observed read positions are preserved.
- Under controlled replication delay, read an update from a fresh follower, switch affinity to a lagged follower, and inspect whether the application prevents regression for consistency-sensitive views.
- Do not treat a deliberately historical snapshot, explicitly eventual feed or user-requested time travel as a monotonic-read guarantee.

## Remediation

- Use session stickiness to a suitable replica, route to a follower with an adequate applied position, or maintain a lower-bound version token on the read path.
- Apply the guard only where user journeys or business invariants require monotonic visibility, and define fallback behavior under lag.

## Exceptions

- An explicitly eventual or independently sampled analytics view need not provide a monotonic session guarantee.
- Single-leader reads or a database/client library already enforcing monotonic reads satisfy this concern.

## Supporting publications

- [Martin Kleppmann, _Designing Data-Intensive Applications_, Sixth Early Release (July 2016), Ch. 5 — Problems With Replication Lag; Monotonic reads, printed pp. 158–159](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/). Page labels refer to the supplied early-release PDF rather than the final 2017 edition.
