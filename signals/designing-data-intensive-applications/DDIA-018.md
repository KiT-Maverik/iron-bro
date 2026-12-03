---
id: DDIA-018
name: 'Live Database Backup Mixes Incompatible Committed Snapshots'
summary: 'A backup scans a database while writes continue without capturing one consistent snapshot or recoverable change position across its contents.'
source: ai
basis: literature-derived
categories: ['database', 'reliability', 'data-engineering']
supportingPublications:
    - title: 'Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 7 — Snapshot isolation and repeatable read; read skew and backups, printed pp. 228–230'
      link: 'https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/'
reporter: null
---

# Live Database Backup Mixes Incompatible Committed Snapshots

## Problem

A long-running backup or export copies different tables, files or partitions at different logical times. Concurrent transfers and linked updates can therefore yield a restored database state that never existed, even though every copied record was committed at the moment it was read.

## Consequences

- Restored balances, references or derived counters may disagree irreversibly.
- A nominally successful backup can conceal a recovery-time integrity failure.

## Detection

- Inspect backup tooling, snapshot/transaction boundaries, WAL/redo capture, cross-partition timestamps and the consistency guarantee of each supported database engine.
- Create a concurrent multi-record update while backing up; restore to an isolated environment and check cross-record invariants and the intended point-in-time recovery target.
- Do not infer inconsistency solely from 'online backup'; database-native consistent snapshots or coordinated log replay may already ensure valid restoration.

## Remediation

- Use database-supported consistent snapshots or a coordinated snapshot-plus-log strategy for all required data sources; retain the change-log range needed to restore to a shared point in time.
- Run periodic restore drills verifying cross-table and cross-partition invariants, not merely archive readability.

## Exceptions

- An explicitly best-effort analytical export with documented weak consistency can be acceptable when not used for transactional disaster recovery.
- Databases with built-in online snapshot/backup guarantees may require no application change.

## Supporting publications

- [Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 7 — Snapshot isolation and repeatable read; read skew and backups, printed pp. 228–230](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/) — Section and pages refer to the supplied 2016 early release rather than the 2017 final edition.
