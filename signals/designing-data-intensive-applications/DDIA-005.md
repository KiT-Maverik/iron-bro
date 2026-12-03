---
id: DDIA-005
name: 'Read-After-Write Path Ignores Replica Visibility Lag'
summary: "A user-facing flow acknowledges a write and immediately reads from an asynchronously replicated follower although the flow requires the user's new value to be visible."
source: ai
basis: literature-derived
categories: ['database', 'reliability', 'backend']
supportingPublications:
    - title: 'Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 5 — Problems With Replication Lag; Reading your own writes, printed pp. 155–158'
      link: 'https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/'
reporter: null
---

# Read-After-Write Path Ignores Replica Visibility Lag

## Problem

A write is committed on a leader while a subsequent read by the same user can be routed to an asynchronously lagging follower. The application promises or assumes read-your-writes consistency but lacks session-aware routing, version tracking, leader reads or another verified read barrier.

## Consequences

- A just-created object, edited profile or submitted comment can appear missing or revert immediately after a success response.
- Client retry and duplicate-creation behavior may turn a transient stale read into a persistent business problem.

## Detection

- Trace the same-user write-acknowledgment and following read path across services, replica routing, caches and load balancing; determine whether the follow-up read is allowed on lagging followers.
- Inspect read-after-write guarantees, session tokens, commit-position propagation, sticky routing, replica-lag checks and tests that delay replication on purpose.
- Verify whether the user flow actually promises immediate self-visibility; generic eventual consistency alone is not a defect.

## Remediation

- Route consistency-sensitive follow-up reads to an appropriate leader or replica that has applied at least the acknowledged commit, with a bounded fallback.
- Propagate session/version tokens across devices or use an explicit freshness window where feasible; document relaxed guarantees for independent read paths.

## Exceptions

- Read-heavy feeds, approximate counters and asynchronously updated public views may intentionally allow stale reads.
- A follower already has synchronous or version-verified visibility, or the UI explicitly waits for eventual completion, so leader routing is unnecessary.

## Supporting publications

- [Martin Kleppmann, _Designing Data-Intensive Applications_, Sixth Early Release (July 2016), Ch. 5 — Problems With Replication Lag; Reading your own writes, printed pp. 155–158](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/). Page labels refer to the supplied early-release PDF rather than the final 2017 edition.
