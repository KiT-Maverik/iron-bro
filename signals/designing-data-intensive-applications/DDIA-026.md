---
id: DDIA-026
name: "Uncoordinated Dual Writes Diverge Across Primary and Derived Stores"
summary: "Concurrent or partially failing application-managed writes to a database and derived index or cache can leave contradictory durable states without a reliable ordering and recovery contract."
source: ai
basis: literature-derived
categories: ["database", "data-engineering", "reliability"]
supportingPublications:
  - title: "Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 11 — Databases and streams; Keeping systems in sync; Change data capture, printed pp. 437–440 (Figure 11-4)"
    link: "https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/"
reporter: null
---

# Uncoordinated Dual Writes Diverge Across Primary and Derived Stores

## Problem
Application code updates a system-of-record database and separately writes the same logical change to a search index, cache, analytics store or other derived representation. When these writes lack a shared ordering/version guard and a durable propagation/retry mechanism, concurrent requests can apply in opposite orders across stores; a crash after the first commit can leave an update permanently missing in the second.

## Consequences
- Search results and secondary representations can disagree with committed source-of-truth state even when every individual call succeeded.
- An interrupted request may leave a partial update that later retries cannot distinguish or repair.

## Detection
- Trace the authoritative mutation route and every dependent write, including transactions, version numbers, retry outbox, CDC, ordered logs and reconciliation jobs.
- Reproduce the book's Figure 11-4 interleaving: two writes to the same entity reach source and derived stores in opposite orders. Also fail between successive writes and inspect durable repair.
- Verify whether a derived store already consumes the authority's committed changelog or enforces monotonic versions. Do not classify intentional, bounded eventual lag as permanent divergence.
- Distinguish this from AR-015 (independent ownership of the same fact), DB-014 (one database business invariant) and BE-010 (out-of-order events at a consumer). Report the concrete cross-store propagation defect only once.

## Remediation
- Publish updates from a single ordered authority using database CDC, a transactional outbox or another durable atomic handoff, and apply version-aware/idempotent downstream updates.
- Add replay and reconciliation for missed changes and test concurrent updates plus crash boundaries; state expected data-freshness limits.

## Exceptions
- Derived data may intentionally be eventually consistent; bounded lag with reliable propagation and reconciliation is not a defect.
- Strongly coordinated multi-store transactions or reliable source-of-truth event streaming can already provide the required guarantees.

## Supporting publications
- [Martin Kleppmann, Designing Data-Intensive Applications (Sixth Early Release, July 2016), Ch. 11 — Databases and streams; Keeping systems in sync; Change data capture, printed pp. 437–440 (Figure 11-4)](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/) — chapter section and page numbers refer to the supplied 2016 early-release PDF, not the final 2017 edition.
