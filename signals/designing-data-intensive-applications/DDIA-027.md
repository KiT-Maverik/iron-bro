---
id: DDIA-027
name: 'Required Stream Replay Exceeds Available Broker Retention'
summary: 'A critical event consumer must replay after supported outages or rebuilding state, but retained log segments expire before the oldest needed offset can be recovered.'
source: ai
basis: literature-derived
categories: ['data-engineering', 'reliability', 'backend']
supportingPublications:
    - title: 'Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 11 — Transmitting Event Streams; Consumer offsets; Disk space usage; Replaying old messages, printed pp. 435–436'
      link: 'https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/'
reporter: null
---

# Required Stream Replay Exceeds Available Broker Retention

## Problem

A consumer derives required durable state from an append-only topic, but its expected recovery, backfill or maximum downtime can exceed the topic's size/time retention. Once old segments are deleted, the persisted consumer offset no longer identifies replayable messages and the supposedly rebuildable state has an irrecoverable gap.

## Consequences

- A restarting consumer can silently skip required changes or rebuild a permanently incomplete materialized view.
- Disaster recovery and new consumer provisioning can fail after long but contractually supported outages.

## Detection

- Trace the consumer's authoritative recovery procedure: full replay, consistent snapshot plus later events, compacted latest-state log, or archive. Determine the oldest required source position and compare its age and byte volume with actual topic retention, observed peak rates, consumer lag and recovery-time commitments.
- Simulate an outage or a new consumer starting after retention truncation; inspect offset-out-of-range handling and verify that recovery fails visibly or reconstructs complete required state rather than silently seeking to the newest offset.
- Distinguish a **compacted latest-state topic** from an immutable domain-event history: compaction can rebuild current key values when its key/delete semantics are sufficient, but it cannot recover every historical event or audit transition (DDIA-028). Verify snapshot offsets, deletion tombstone retention and uninterrupted replay across the snapshot/log boundary.
- Do not flag short broker retention when a proven authoritative snapshot or tiered archive covers the full supported recovery horizon.

## Remediation

- Align log/archival retention with maximum supported lag or provide a verified consistent snapshot, compaction or long-term archive from which replay can resume.
- Alert on time-to-retention-exhaustion rather than raw lag alone; make out-of-range offsets fail safely and require deliberate reconstruction.

## Exceptions

- Best-effort telemetry streams may explicitly tolerate some dropped events.
- A consumer that can be rebuilt from authoritative snapshots and a retained incremental log may not need full history.

## Supporting publications

- [Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 11 — Transmitting Event Streams; Consumer offsets; Disk space usage; Replaying old messages, printed pp. 435–436](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/) — chapter section and page numbers refer to the supplied 2016 early-release PDF, not the final 2017 edition.
