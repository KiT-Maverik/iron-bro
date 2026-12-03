import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/philosophy-software-design/APSD-012.md; source ID is provenance, not a database key. */
const signal = {
    "slug": "philosophy-software-design-speculative-performance-optimization-adds-unjustified-complexity",
    "name": "Speculative Performance Optimization Adds Unjustified Complexity",
    "summary": "An optimization introduces ongoing code or interface complexity without credible evidence that the targeted path matters or that the change yields a needed improvement.",
    "source": "ai",
    "category": "MNT",
    "areas": [
        "cross-cutting"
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
    "problem": "A performance-motivated implementation adds caches, custom memory layouts, conditional fast paths, duplicated state, low-level tuning, or more complicated contracts, but the optimization lacks a substantiated critical-path hypothesis and meaningful before/after evidence. The complexity remains even if the change achieves no material improvement for relevant workloads. The problem is **retained design cost without demonstrated benefit**, not the mere absence of a benchmark file or the fact that performance was considered.",
    "consequences": "- More state and branching impose new correctness, testing and maintenance burdens without a justified latency, throughput, energy or resource benefit.\n- Tuning may target the wrong bottleneck and leave the real user-facing performance problem unresolved.\n- Complicated external APIs can constrain future refactors for gains that do not matter to supported usage.",
    "detection": "1. Identify the actual complexity introduced for performance (additional mutable state, fast-path/slow-path logic, special allocation, algorithmic indirection or configuration). Find the stated objective and affected user-facing workload.\n2. Look for profiling, traces, realistic benchmarks, resource budgets or prior measured platform constraints that justify focusing on this path. Check whether the change removes an intrinsically expensive operation in an already demonstrated critical workflow; such changes may need less elaborate profiling.\n3. Compare a representative pre-change baseline against post-change behavior where feasible, including latency distribution, throughput, allocation and correctness. Account for warmup, input distribution, caching, hardware and noise rather than accepting microbenchmark numbers blindly.\n4. Assess whether the benefit offsets the specific added complexity. If measurement is unavailable, report a **qualified hypothesis** and what evidence would decide it, not a confirmed performance regression.\n5. Do not flag naturally efficient, simple design choices or a well-justified design for a known strict budget because an optimization happened early.\n\n**Boundary:** CC-044 in the unmerged Clean Code PR concerns speculative _concurrency_ for speed; AR-023 concerns shipped runtime framework overhead against a target's resource budget. This signal requires a **complexity-adding optimization** whose need or benefit is inadequately supported. CC-064 concerns a specific lost early-exit regression, not general optimization evidence.",
    "remediation": "First confirm a consequential performance need and locate dominant costs. Prefer eliminating expensive work (network calls, copies, allocations or unnecessary passes) without worsening the interface. Compare simple and optimized versions on relevant workloads and keep the more complex form only if it provides a meaningful, reproducible benefit under the system's constraints. Document the trade-off and add proportionate regression measurements where repeatability is practical; revert unhelpful speculative machinery while preserving functional behavior.",
    "exceptions": "A hard latency deadline, evidence from a comparable system, hardware constraints, architectural cost analysis or an external contract can justify early design decisions without a fresh benchmark in the repository. Performance tests may live outside the repository. Safety- or real-time-critical performance sometimes warrants conservative preallocation or redundant checks. Do not demand metrics merely to permit ordinary selection of an efficient standard data structure.",
    "supportingPublications": [
        "a-philosophy-of-software-design"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = ["a-philosophy-of-software-design"];
export default signal;
