---
id: DDIA-021
name: "Two-Phase Commit Coordinator Has No Recoverable Decision Log"
summary: "A distributed transaction coordinator may lose or fail to recover prepare/commit decisions while participant transactions remain prepared and hold locks."
source: ai
basis: literature-derived
categories: ["database", "reliability", "architecture"]
supportingPublications:
  - title: "Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 9 — Distributed transactions in practice; Recovering from coordinator failure, printed pp. 350–354"
    link: "https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/"
reporter: null
---

# Two-Phase Commit Coordinator Has No Recoverable Decision Log

## Problem
A workflow uses a two-phase commit or XA-style coordinator whose durable state, replication or recovery path is not protected to the level needed for a required distributed atomicity guarantee. After participants prepare, a coordinator loss can strand in-doubt transactions and prevent safe rollback or commit decisions.

## Consequences
- Participants can retain locks indefinitely, blocking otherwise healthy transactions.
- Operators may be forced into dangerous manual transaction resolution with incomplete provenance.

## Detection
- Locate transaction coordinator configuration, transaction log storage, HA topology, recovery jobs and participant transaction timeout behavior.
- Simulate coordinator termination after prepare but before the outcome is recorded/communicated; verify that it can recover the original decision and that in-doubt transactions are visible and operationally recoverable.
- Do not mark every use of 2PC or every nonreplicated coordinator as automatically defective; establish failure tolerance and transaction duration requirements.

## Remediation
- Make coordinator decision records durable/recoverable with appropriate replication, persistent logs and recovery procedures; observe in-doubt transaction counts and lock age.
- When distributed atomicity is not a requirement, consider a well-defined saga/outbox or other workflow that explicitly tolerates compensations and partial states. Do not present compensation as atomic rollback.

## Exceptions
- Small coordinated systems with accepted downtime and carefully bounded recovery may use simpler coordinators.
- A managed database/platform may implement fully recoverable 2PC internally; verify its contracts rather than reconstructing it.

## Supporting publications
- [Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 9 — Distributed transactions in practice; Recovering from coordinator failure, printed pp. 350–354](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/) — Section and pages refer to the supplied 2016 early release rather than the 2017 final edition.
