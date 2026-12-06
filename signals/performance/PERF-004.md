---
id: PERF-004
name: 'Cache Maintenance Costs Exceed Its Reuse Benefit'
summary: 'A cache retains cheap, short-lived or rarely reused entries whose memory and maintenance cost outweighs avoided recomputation.'
source: ai
basis: literature-derived
categories: ['performance', 'backend', 'architecture']
supportingPublications:
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 26 §26.3 pp. 628–629 — caching adds overhead and only benefits sufficiently repeated work'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
    - title: 'Michael T. Nygard, Release It! (1st ed., 2007), Ch. 10, §10.2 (Use Caching Carefully)'
      link: 'https://openlibrary.org/books/OL8592978M/Release_It%21'
reporter: null
---

# Cache Maintenance Costs Exceed Its Reuse Benefit

## Problem

An application caches values regardless of whether they will be reused or are expensive to recompute. The cache's bookkeeping, key construction, memory retention, invalidation and lookup costs consume resources without a proportional reduction in expensive work.

## Consequences

- Cache memory displaces working memory, increases collection or eviction churn, and can make a service slower than a direct calculation.
- Complex invalidation and warmup mechanisms create operational failure modes for values that did not need caching.

## Detection

- Identify the data's generation/retrieval cost, change rate, entry size, hit/miss rate, cold-start cost and any eviction/expiration behavior.
- Profile representative requests with and without the cache when feasible. Confirm whether entries are reused sufficiently often to offset retention and invalidation cost.
- Do not flag a low hit rate alone if miss cost is exceptionally high, or confuse this signal with REL-006, which concerns genuinely unbounded growth rather than low-value _bounded_ caching.

## Remediation

- Remove or narrow caches that provide no meaningful reuse benefit; compute inexpensive values directly and cache only expensive values with a realistic reuse horizon.
- Right-size cache storage to measured working sets and validate end-to-end performance and data correctness after changes.

## Exceptions

- Rarely accessed items can still warrant caching when their misses are very costly or latency-sensitive; a small bounded cache may have negligible downside.

## Supporting publications

- [Michael T. Nygard, Release It! (1st ed., 2007), Ch. 10, §10.2 (Use Caching Carefully)](https://openlibrary.org/books/OL8592978M/Release_It%21)
