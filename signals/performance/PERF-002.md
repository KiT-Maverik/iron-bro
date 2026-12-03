---
id: PERF-002
name: 'Unchanged Shared Content Recomputed on Every Request'
summary: 'Expensive rendering or transformation runs repeatedly for content unchanged across many requests and viewers.'
source: ai
basis: literature-derived
categories: ['performance', 'backend', 'frontend']
supportingPublications:
    - title: 'Michael T. Nygard, Release It! (1st ed., 2007), Ch. 7, §7.6 (Aftermath); Ch. 10, §10.3 (Precompute Content)'
      link: 'https://openlibrary.org/books/OL8592978M/Release_It%21'
reporter: null
---

# Unchanged Shared Content Recomputed on Every Request

## Problem

A high-traffic request path recomputes or renders shared content on every call even though its source data changes much less often than it is served. Dynamic generation involves avoidable database work, string processing, format conversion or complex template rendering despite nearly identical output.

## Consequences

- Repeated CPU, allocation and database work reduces throughput and increases tail latency, including cold-load or peak intervals.
- Unnecessary personalization/session creation or cache warming may magnify the costs across instances.

## Detection

- Trace generation of a candidate shared output and identify actual input dependencies, update cadence, request frequency and measured or plausible processing cost.
- Compare a sample of outputs across viewers and time. Establish which pieces vary by identity, locale, authorization, time or freshness constraints before calling the work invariant.
- Check whether suitable CDN, framework/edge caching, precomputed asset generation, incremental render or static/streamed output already prevents repeated computation.

## Remediation

- Where justified by measured request-to-change ratio, move expensive computation to data-change, publication or build events, store reusable results and serve them using proper cache keys and invalidation.
- Keep only necessary personalized or freshness-sensitive portions dynamic, and verify correctness and security under changes.

## Exceptions

- Fast cheap calculations, individualized data, strict real-time correctness or highly volatile content may favor runtime rendering. A precompute pipeline with costly invalidations may be a worse trade-off.

## Supporting publications

- [Michael T. Nygard, Release It! (1st ed., 2007), Ch. 7, §7.6 (Aftermath); Ch. 10, §10.3 (Precompute Content)](https://openlibrary.org/books/OL8592978M/Release_It%21)
