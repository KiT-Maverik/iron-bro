---
id: DDIA-007
name: 'Last-Write-Wins Resolution Silently Discards Concurrent Business Edits'
summary: 'Replicated writes rely on timestamp-based last-write-wins even where separate concurrent edits must both survive or be reported as conflicts.'
source: ai
basis: literature-derived
categories: ['database', 'reliability', 'data-engineering']
supportingPublications:
    - title: 'Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 8 — Relying on synchronized clocks; Timestamps for ordering events, printed pp. 282–285'
      link: 'https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/'
    - title: 'Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 5 — Multi-leader replication; Handling write conflicts; Leaderless replication; Detecting concurrent writes, printed pp. 164–166 and 178–184'
      link: 'https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/'
reporter: null
---

# Last-Write-Wins Resolution Silently Discards Concurrent Business Edits

## Problem

Concurrent writes to the same logical item arrive through different leaders or replicas, and the conflict resolution layer retains only the maximum-timestamp value. If the domain requires independent updates to be preserved, merged or explicitly rejected, this strategy can lose a successfully acknowledged change without a conflict being surfaced.

## Consequences

- Shopping-cart items, edits or counters disappear from durable state even though users received successful write acknowledgments.
- Wall-clock skew and nondeterministic replay can make the surviving value depend on infrastructure details rather than business ordering.

## Detection

- Identify effective merge policy on multi-writer paths, including database LWW defaults, field-level merges, timestamps and client-side reconciliation.
- Construct concurrent updates with distinct business intent and reorder their arrivals; inspect whether both effects are retained or conflict notification is produced.
- Check the domain semantics: for disposable cache entries or replaceable status snapshots, losing the losing write can be deliberate and acceptable.

## Remediation

- For non-lossy data, use version-aware conditional updates, causal/version vectors, conflict surfacing or a domain-specific deterministic merge (e.g., commutative operations) as appropriate.
- Specify which fields are truly replaceable and which require strong coordination or explicit resolution; test out-of-order and concurrent histories.

## Exceptions

- LWW is legitimate for values explicitly defined as replaceable or when duplicate/lost concurrent writes are harmless.
- A single-writer authority with proven serialization may remove the concurrent-write condition entirely; do not infer it from a replicated deployment alone.

## Supporting publications

- [Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 8 — Relying on synchronized clocks; Timestamps for ordering events, printed pp. 282–285](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/) — Cross-node wall-clock skew can make timestamp-based latest-value arbitration discard a causally later write; the original Ch. 5 LWW discussion remains canonical.
- [Martin Kleppmann, _Designing Data-Intensive Applications_, Sixth Early Release (July 2016), Ch. 5 — Multi-leader replication; Handling write conflicts; Leaderless replication; Detecting concurrent writes, printed pp. 164–166 and 178–184](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/). Page labels refer to the supplied early-release PDF rather than the final 2017 edition.
