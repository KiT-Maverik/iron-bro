import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/code-complete/CCOMP-006.md; the reference ID is provenance, not a database key. */
const signal = {
    "slug": "code-complete-resource-allocation-and-release-ownership-is-implicit-across-callers",
    "name": "Resource Allocation and Release Ownership Is Implicit Across Callers",
    "summary": "Resource-producing code transfers a pointer or handle without a reliable contract identifying who may use, retain and release it.",
    "source": "ai",
    "category": "RLB",
    "areas": [
        "api",
        "backend"
    ],
    "architectureStyles": [
        "agnostic"
    ],
    "languages": [
        "agnostic"
    ],
    "frameworks": [
        "agnostic"
    ],
    "runtimes": [],
    "ecosystems": [],
    "tools": [],
    "agentEnvironments": [],
    "problem": "An API allocates a native resource, memory region, file handle or other explicitly managed object, then exposes its raw handle to consumers **without a clear lifetime and ownership contract**. A callee may allocate and expect an unrelated caller to free it, or callers may retain borrowed references after the owner releases them. There is no reliable rule for who releases the resource, how long borrowing remains valid, or how exceptional paths clean up. The signal concerns the missing shared contract, not every use of pointers or manual resource management.",
    "consequences": "- Leaks, use-after-free, double-free and resource exhaustion become more likely as callers evolve independently.\n- Error or early-return paths can bypass necessary cleanup.\n- Callers may have to know allocator-specific release operations, coupling implementation details to public interfaces.\n- Concurrency, cancellation, caching or retry paths can expose previously hidden lifetime ambiguity.",
    "detection": "1. Identify a resource type that must be explicitly closed, disposed, freed or returned. Trace its **creation, handoff, storage, borrowing, release and exceptional exits** through all relevant callers.\n2. Inspect documentation, type contracts and ownership conventions: does the return value transfer ownership, provide a scoped borrow, or share reference-counted responsibility? Check whether another layer or runtime enforces the lifetime.\n3. Establish a plausible supported path where no component releases the resource, callers both believe the other owns cleanup, or a reference outlives the releasing owner. Require concrete dataflow or lifecycle evidence; a raw pointer alone is insufficient.\n4. Verify existing mitigations such as RAII, scope guards, move-only types, language borrowing rules, try/finally, managed lifetimes or idempotent close semantics.\n5. Distinguish from **CC-062**, which specifically covers *two independently scheduled owners* disposing the same resource during overlapping lifecycles. **CC-029** covers partial-state handling after failure. Report the most specific underlying ownership defect once.",
    "remediation": "Define ownership transfer, borrowed lifetime and disposal responsibility at the smallest suitable API boundary. Prefer scope-bound management (RAII, safe references, context managers, using/defer/finally, verified framework lifecycles) where available. If manual release is required, pair a documented construction operation with its correct cleanup operation, expose release semantics through a stable contract, and test normal, early-return, error, cancellation and reuse paths. Avoid blindly resetting raw pointers if other aliases can still reference freed storage.",
    "exceptions": "Device drivers, FFI, memory pools, arena allocators, custom allocators and performance-sensitive native systems may need explicit handle management. A clear enforced convention or ownership model can make these safe. Garbage-collected values without explicit external resource lifetimes do not require manufactured disposal APIs.",
    "supportingPublications": [
        "code-complete-2e"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = ['code-complete-2e'];
export default signal;
