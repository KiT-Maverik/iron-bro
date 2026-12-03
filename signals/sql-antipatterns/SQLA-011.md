---
id: SQLA-011
name: 'External Persistent Objects Without Coordinated Lifecycle'
summary: 'Database rows reference external files or objects without preserving required consistency, recoverability and access semantics across both stores.'
source: ai
basis: literature-derived
categories: ['database', 'reliability', 'architecture']
supportingPublications:
    - title: 'Bill Karwin, SQL Antipatterns (2010), Ch. 12 — Phantom Files, pp. 139–147'
      link: 'https://www.pragprog.com/titles/bksqla/'
reporter: null
---

# External Persistent Objects Without Coordinated Lifecycle

## Problem

The database is treated as the complete durable state even though its records point to independently managed files or objects. Changes to metadata and content have separate commit, retention, deletion, backup and authorization mechanisms; a database transaction does not automatically govern the external object.

## Consequences

A failed transaction or concurrent reader may observe a missing or prematurely replaced object. Unreferenced objects can accumulate, a restore can recover references but not corresponding content, and database privileges alone do not protect external bytes.

## Detection

Trace create, replace, delete, rollback and recovery paths for objects referenced by durable rows. Check behavior when either write fails, and when a reader or backup runs between writes. Inspect object retention, garbage collection, reference validation, restore manifests and access policy; confirm an unmet requirement or demonstrated failure. Do not flag external storage from a path or URL column alone.

## Remediation

For suitably sized assets and transaction-heavy workloads consider database BLOBs or a database-supported managed large-object mechanism. For external storage, use immutable object identities/versioning, publish references only after successful durable upload, defer destructive deletion until no retained reference needs the object, and implement idempotent cleanup or reconciliation. Coordinate backup/restore and test failure windows and authorization; these are engineering extensions of the book's lifecycle reasoning, not claims that the two stores share an ACID transaction.

## Exceptions

Large media, CDN delivery, independent editing, or operational cost can favor external object storage. Public or regenerable assets may not require strict rollback or point-in-time restoration. Judge against actual durability, recovery and access contracts; do not mandate BLOB storage.

## Supporting publications

- [Bill Karwin, SQL Antipatterns (2010), Ch. 12 — Phantom Files, pp. 139–147](https://www.pragprog.com/titles/bksqla/) — Pragmatic Bookshelf, first printing, ISBN 978-1-934356-55-5.
