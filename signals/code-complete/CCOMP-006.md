---
id: CCOMP-006
name: 'Resource Allocation and Release Ownership Is Implicit Across Callers'
summary: 'Resource-producing code transfers a pointer or handle without a reliable contract identifying who may use, retain and release it.'
source: ai
basis: literature-derived
categories: ['reliability', 'code-quality', 'architecture']
architectureStyles: ['agnostic']
languages: ['agnostic']
frameworks: ['agnostic']
runtimes: []
ecosystems: []
tools: []
agentEnvironments: []
supportingPublications:
    - title: 'Steve McConnell, Code Complete (2nd ed., Microsoft Press, 2004), Ch. 13, §13.2, pp. 325–333 — pointer initialization, allocation/deallocation symmetry and lifetime checks'
      link: https://www.microsoftpressstore.com/store/code-complete-9780735619678
reporter: null
---

# Resource Allocation and Release Ownership Is Implicit Across Callers

## Problem

An API allocates a native resource, memory region, file handle or other explicitly managed object, then exposes its raw handle to consumers **without a clear lifetime and ownership contract**. A callee may allocate and expect an unrelated caller to free it, or callers may retain borrowed references after the owner releases them. There is no reliable rule for who releases the resource, how long borrowing remains valid, or how exceptional paths clean up. The signal concerns the missing shared contract, not every use of pointers or manual resource management.

## Consequences

- Leaks, use-after-free, double-free and resource exhaustion become more likely as callers evolve independently.
- Error or early-return paths can bypass necessary cleanup.
- Callers may have to know allocator-specific release operations, coupling implementation details to public interfaces.
- Concurrency, cancellation, caching or retry paths can expose previously hidden lifetime ambiguity.

## Detection

1. Identify a resource type that must be explicitly closed, disposed, freed or returned. Trace its **creation, handoff, storage, borrowing, release and exceptional exits** through all relevant callers.
2. Inspect documentation, type contracts and ownership conventions: does the return value transfer ownership, provide a scoped borrow, or share reference-counted responsibility? Check whether another layer or runtime enforces the lifetime.
3. Establish a plausible supported path where no component releases the resource, callers both believe the other owns cleanup, or a reference outlives the releasing owner. Require concrete dataflow or lifecycle evidence; a raw pointer alone is insufficient.
4. Verify existing mitigations such as RAII, scope guards, move-only types, language borrowing rules, try/finally, managed lifetimes or idempotent close semantics.
5. Distinguish from **CC-062**, which specifically covers _two independently scheduled owners_ disposing the same resource during overlapping lifecycles. **CC-029** covers partial-state handling after failure. Report the most specific underlying ownership defect once.

## Remediation

Define ownership transfer, borrowed lifetime and disposal responsibility at the smallest suitable API boundary. Prefer scope-bound management (RAII, safe references, context managers, using/defer/finally, verified framework lifecycles) where available. If manual release is required, pair a documented construction operation with its correct cleanup operation, expose release semantics through a stable contract, and test normal, early-return, error, cancellation and reuse paths. Avoid blindly resetting raw pointers if other aliases can still reference freed storage.

## Exceptions

Device drivers, FFI, memory pools, arena allocators, custom allocators and performance-sensitive native systems may need explicit handle management. A clear enforced convention or ownership model can make these safe. Garbage-collected values without explicit external resource lifetimes do not require manufactured disposal APIs.
