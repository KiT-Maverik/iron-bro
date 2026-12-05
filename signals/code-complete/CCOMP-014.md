---
id: CCOMP-014
name: 'Hot-Path Traversal Order Defeats Proven Data Locality'
summary: 'A performance-critical traversal repeatedly crosses large or noncontiguous memory regions despite an equivalent locality-preserving iteration order.'
source: ai
basis: literature-derived
categories: ['performance', 'code-quality']
architectureStyles: ['agnostic']
languages: ['agnostic']
frameworks: ['agnostic']
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 25, §25.3, p. 599 — page-fault amplification from column-major traversal of row-oriented data'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
reporter: null
---

# Hot-Path Traversal Order Defeats Proven Data Locality

## Problem

A frequent or performance-critical loop traverses a large data structure in an access order that forces repeated nonlocal memory accesses, page faults or cache misses **despite a behaviorally equivalent traversal order that follows the structure's actual layout**. For example, when a large array is represented by row-oriented storage, repeatedly iterating over columns first can touch a distant row on every inner-loop iteration. McConnell's Ch. 25 §25.3 describes a Java array initializer whose inner loop crosses large row objects, amplifying paging work.

The issue depends on **real representation, size and hot-path evidence**. Loop nesting or an unfamiliar access pattern alone does not establish the defect.

## Consequences

- Poor cache/TLB locality and repeated page or buffer transitions can dominate execution time in large workloads.
- The algorithm appears linear in element count but can be much slower than an equivalent layout-aware traversal.
- Time is spent moving data rather than performing useful computation, increasing latency and resource contention.
- Small fixtures can conceal the regression because their working set fits in cache or memory.

## Detection

1. Identify the actual in-memory or storage layout (contiguous rows, columnar arrays, nested heap objects, tiles, strides, matrix views, database-oriented batches). Do not assume all multidimensional arrays use the same layout.
2. Trace the inner loop's addresses or access pattern against that layout, including element size, stride, allocation and relevant concurrency effects.
3. Establish a meaningful workload size and a runtime metric indicating locality cost: profile, hardware cache counters, page faults, allocations, wall-clock comparison or a controlled representative benchmark.
4. Evaluate whether loop interchange or blocked/tiling traversal is **behaviorally safe**: operations may be order-dependent, mutate shared state, rely on previous elements or require stable side-effect ordering.
5. Confirm an improvement against a representative alternative; do not report just because a loop looks column-major. Distinguish from `PERF-003` (per-item remote network calls) and `CCOMP-013` (unmeasured optimization-induced complexity).

## Remediation

Use traversal order aligned with the concrete layout, or block/tiling strategies when they improve locality without changing required results. Where possible, keep the simple version and benchmark both variants on representative hardware and inputs. Preserve ordering dependencies, concurrent semantics and output correctness. Avoid implementing a manual cache optimization if the runtime/compiler or data abstraction already achieves comparable locality.

## Exceptions

Columnar memory, GPU/vectorized kernels, transpose operations, cache-blocked algorithms, small working sets and deliberately order-dependent computations can favor a different traversal. Database access patterns and distributed storage may have different dominant costs. A matrix example written in Java/C is not evidence of poor locality in every language or layout.
