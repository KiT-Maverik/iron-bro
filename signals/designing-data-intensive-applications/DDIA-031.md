---
id: DDIA-031
name: 'Stream-Table Enrichment Uses Wrong Historical State Version'
summary: 'A time-dependent stream join enriches events against whichever reference state is currently available, although the output requires the reference values valid when each event occurred.'
source: ai
basis: literature-derived
categories: ['data-engineering', 'database', 'backend']
supportingPublications:
    - title: 'Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 11 — Processing Streams; Stream-table join; Time-dependence of joins, printed pp. 458–460'
      link: 'https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/'
reporter: null
---

# Stream-Table Enrichment Uses Wrong Historical State Version

## Problem

A processor joins historical user activity, transaction or inventory events with a mutable customer/profile/price table. The contract requires attributes at event time, but the implementation uses the current table contents or nondeterministic cross-stream arrival ordering. Replaying the same events after a profile change then changes historical results.

## Consequences

- Rebuilt historical reports, prices or attribution may drift with later profile updates even though the original input events did not change.
- Consumers running at different times can produce conflicting derived data from identical event history.

## Detection

- Determine whether the contract requires reference values **at event time** or the current value at processing time. Trace where the join obtains its reference version: latest-state table lookup, CDC history, bitemporal/effective-time table, or versioned snapshot.
- Replay an event from before a price/profile change both before and after the reference update. Verify the same historical version is selected, including exact validity-boundary timestamps, out-of-order reference updates and late events. Inspect whether the historical versions needed for the replay horizon are retained.
- Check whether the timestamp denotes the business-valid time or only the database commit/processing time; a timestamped update log is not automatically a valid as-of reference history when retroactive corrections are possible.
- Prefer this signal to DDIA-023 when the concrete problem is a temporal-join contract, not generic nondeterministic input to a replayable task. Keep BE-010 for a distinct out-of-order projection overwrite.

## Remediation

- Use versioned reference snapshots or a temporal/as-of join with effective timestamps and a defined late-arrival ordering policy when historical semantics are required.
- Persist enough historical lookup changes for deterministic replay and test both old and new versions around update boundaries.

## Exceptions

- Enriching with deliberately current values is valid for up-to-date personalisation and live notifications.
- When the reference attributes are immutable or the contract tolerates current-value enrichment, historical versioning is unnecessary.

## Supporting publications

- [Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 11 — Processing Streams; Stream-table join; Time-dependence of joins, printed pp. 458–460](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/) — chapter section and page numbers refer to the supplied 2016 early-release PDF, not the final 2017 edition.
