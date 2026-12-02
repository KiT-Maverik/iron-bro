---
id: PERF-003
name: "Per-Item Remote Calls Create Chatty High-Latency API"
summary: "A consumer retrieves a collection remotely, then makes further network calls for each item's properties instead of using a coherent batch operation."
source: ai
basis: literature-derived
categories: ["performance","api","architecture"]
supportingPublications:
  - title: "Michael T. Nygard, Release It! (1st ed., 2007), Ch. 9, §9.9 (Integration Point Latency; RMI Across the Seas)"
    link: "https://openlibrary.org/books/OL8592978M/Release_It%21"
reporter: null
---

# Per-Item Remote Calls Create Chatty High-Latency API

## Problem
A remote API mimics fine-grained in-process object access: a caller fetches a list, then performs one or more network round trips per element or property for the same screen or operation. Call count scales with collection size and each trip incurs latency independent of useful computation.

## Consequences
- A path that performs well over a local network becomes unusable across regions or high-latency links; request handlers remain occupied longer.
- Added round trips increase network overhead and amplify partial-failure handling complexity.

## Detection
- Trace one complete user operation across process boundaries. Count wire-level calls as item count increases, distinguishing local method invocations from actual RPCs.
- Measure representative round-trip latency and the number of sequential versus parallel calls, payload sizes and existing batching/caching; identify a feasible response shape that supplies the consumer's needed data.
- Do not double-report DB-001 (N+1 SQL queries) when the observed root cause is database round trips; this signal specifically requires a remote service boundary and consumer-level API chattiness.

## Remediation
- Offer a bounded batch or purpose-built summary endpoint returning needed fields in one/few calls, or pipeline/batch requests when supported; avoid dumping entire entities to solve the problem.
- Preserve pagination, authorization and payload-size safeguards; confirm improved end-to-end latency over realistic links.

## Exceptions
- Tiny bounded collections, intentionally independent cacheable calls, streaming interfaces or parallel operations with measured acceptable latency may not justify a new endpoint.

## Supporting publications
- [Michael T. Nygard, Release It! (1st ed., 2007), Ch. 9, §9.9 (Integration Point Latency; RMI Across the Seas)](https://openlibrary.org/books/OL8592978M/Release_It%21)
