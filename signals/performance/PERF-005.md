---
id: PERF-005
name: "Cache Invalidation Triggers a Coordinated Reload Storm"
summary: "Invalidating popular cached values causes many replicas or callers to refetch the same data simultaneously and overload the origin."
source: ai
basis: literature-derived
categories: ["performance","reliability","backend"]
supportingPublications:
  - title: "Michael T. Nygard, Release It! (1st ed., 2007), Ch. 10, §10.2 (Use Caching Carefully; invalidation strategy)"
    link: "https://openlibrary.org/books/OL8592978M/Release_It%21"
  - title: "Michael T. Nygard, Release It! (1st ed., 2007), Ch. 17, §17.2 (Designing for Transparency: cross-replica cache invalidation)"
    link: "https://openlibrary.org/books/OL8592978M/Release_It%21"
reporter: null
---

# Cache Invalidation Triggers a Coordinated Reload Storm

## Problem
A shared invalidation or expiry event evicts the same hot key across instances, after which many concurrent requests independently recompute or refetch the entry. The work is duplicated at the slow origin, producing a load spike exactly when a cache is no longer serving requests.

## Consequences
- Databases or remote dependencies receive a sudden concentrated demand spike; response latency and retries can amplify the outage.
- Repeated full flushes or synchronized expiry can trigger recurring self-inflicted overload.

## Detection
- Trace nominally read-only display paths for accidental data updates or 'touch' operations that publish invalidations to every replica. A single page view may invalidate many other caches, causing repeated refetches and increasing total load with every new server even if there is no explicit batch flush.
- Trace expiration/invalidation fan-out, distributed cache semantics and reload behavior for high-traffic keys at production replica count.
- Test concurrent misses after invalidation and measure distinct origin fetches, in-flight duplicate work, queue depths and downstream saturation.
- Distinguish an actual cache refill fan-out from scheduled retry alignment (BE-006) or normal eviction; verify that the origin has a meaningful bottleneck and no existing single-flight or refresh coordination.

## Remediation
- Coalesce concurrent loads per key, stagger expiry or revalidation, selectively invalidate only affected entries, or prewarm high-demand values.
- Where correctness permits, use stale-while-revalidate or bounded refresh to retain service while avoiding a synchronized miss storm; instrument origin fetch amplification and recovery.

## Exceptions
- Strict consistency can prohibit stale serving, and small/low-traffic caches may safely reload in parallel. An external cache tier may already coalesce hot-key fetches.

## Supporting publications
- [Michael T. Nygard, Release It! (1st ed., 2007), Ch. 17, §17.2 (Designing for Transparency: cross-replica cache invalidation)](https://openlibrary.org/books/OL8592978M/Release_It%21)
- [Michael T. Nygard, Release It! (1st ed., 2007), Ch. 10, §10.2 (Use Caching Carefully; invalidation strategy)](https://openlibrary.org/books/OL8592978M/Release_It%21)
