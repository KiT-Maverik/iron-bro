---
id: RG-DP-006
name: "Mutable Flyweight Context Contamination"
summary: "Shared instances intended to hold intrinsic reusable data retain caller-specific mutable state and contaminate one another."
source: ai
basis: literature-derived
categories: ["architecture", "code-quality"]
architectureStyles: ["agnostic"]
languages: ["agnostic"]
frameworks: ["agnostic"]
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
  - title: "Refactoring.Guru — Flyweight"
    link: https://refactoring.guru/design-patterns/flyweight
reporter: null
---

# Mutable Flyweight Context Contamination

## Problem
An object pool or flyweight cache shares an object across callers but stores context-specific values such as selection state, request parameters or current owner in that shared instance. A second caller then overwrites data the first still expects. The defect is misclassifying mutable extrinsic state as safe intrinsic shared state; the Flyweight pattern itself is not a smell.

## Consequences
Different tenants, requests or graphical elements influence one another through reused objects. Rendering and calculations become order-dependent; concurrency introduces races and stale-state errors; reproductions often require specific interleavings.

## Detection
Locate cached reusable instances and classify each field as intrinsic (stable across consumers) or extrinsic (dependent on a particular use). Trace writes after object creation, the cache key used for reuse and whether the same instance can be in use concurrently. Construct two consumers with distinct extrinsic contexts and alternate operations to see whether one changes the other's result. Distinguish a Flyweight storing intentionally shared intrinsic data from a reusable *pooled* object whose lease must reset or isolate per-borrower state. Check immutability, locking and cache invalidation before claiming sharing is unsafe. Overlap with `RG-DP-001` if a singleton cache is the vehicle; file the most specific root cause once.

## Remediation
Make reusable intrinsic state immutable or safely synchronized and pass extrinsic data with each operation. Split per-use state from the shared flyweight, strengthen cache keys where the supposedly intrinsic state actually differs, and test concurrent and sequential reuse, including failed or cancelled operations. For an object pool, reset mutable state before reissue or enforce exclusive leases rather than pretending pooled mutable instances are immutable flyweights. If safety costs outweigh measured resource savings, remove the sharing layer and use ordinary instances.

## Exceptions
Immutable value objects, interned strings, compiler metadata and deliberately synchronized caches can be safely shared. Some caches expose mutation through controlled protocols; do not require allocation per caller when their contract already enforces isolation.
