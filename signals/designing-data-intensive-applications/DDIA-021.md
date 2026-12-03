---
id: DDIA-021
name: 'Two-Phase Commit Coordinator Has No Recoverable Decision Log'
summary: 'A distributed transaction coordinator may lose or fail to recover prepare/commit decisions while participant transactions remain prepared and hold locks.'
source: ai
basis: literature-derived
categories: ['database', 'reliability', 'architecture']
supportingPublications:
    - title: 'Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 9 — Distributed transactions in practice; Recovering from coordinator failure, printed pp. 350–354'
      link: 'https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/'
reporter: null
---

# Two-Phase Commit Coordinator Has No Recoverable Decision Log

## Problem

A workflow uses a two-phase commit or XA-style coordinator whose durable state, replication or recovery path is not protected to the level needed for a required distributed atomicity guarantee. After participants prepare, a coordinator loss can strand in-doubt transactions and prevent safe rollback or commit decisions.

## Consequences

- Participants can retain locks indefinitely, blocking otherwise healthy transactions.
- Operators may be forced into dangerous manual transaction resolution with incomplete provenance.

## Detection

- Locate coordinator configuration, durable decision log, transaction identifiers, participant list, recovery procedures and actual failure-tolerance requirement. Confirm that every participant's prepared transaction can be correlated with a recoverable coordinator decision.
- Exercise at least two crash boundaries: after some/all participants prepare but **before** the commit/abort decision becomes durable, and after a decision is durably recorded but **before** every participant learns it. Recover the coordinator and verify that it safely decides or re-drives completion without unilateral participant commit/abort.
- Check whether in-doubt transactions are observable, how long locks remain held and whether an operator can perform documented recovery after coordinator storage loss. A temporary coordinator outage alone does not prove an unrecoverable decision-log defect.
- Do not condemn 2PC itself or demand replication beyond the promised availability/recovery target; managed systems may provide the needed persistence internally.

## Remediation

- Make coordinator decision records durable/recoverable with appropriate replication, persistent logs and recovery procedures; observe in-doubt transaction counts and lock age.
- When distributed atomicity is not a requirement, consider a well-defined saga/outbox or other workflow that explicitly tolerates compensations and partial states. Do not present compensation as atomic rollback.

## Exceptions

- Small coordinated systems with accepted downtime and carefully bounded recovery may use simpler coordinators.
- A managed database/platform may implement fully recoverable 2PC internally; verify its contracts rather than reconstructing it.

## Supporting publications

- [Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 9 — Distributed transactions in practice; Recovering from coordinator failure, printed pp. 350–354](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/) — Section and pages refer to the supplied 2016 early release rather than the 2017 final edition.
