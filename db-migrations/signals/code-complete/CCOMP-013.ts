import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/code-complete/CCOMP-013.md; the reference ID is provenance, not a database key. */
const signal = {
    "slug": "code-complete-performance-driven-code-complexity-lacks-representative-measurement",
    "name": "Performance-Driven Code Complexity Lacks Representative Measurement",
    "summary": "A performance-motivated code transformation increases implementation complexity without evidence that it improves a relevant bottleneck under supported workloads.",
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
    "problem": "Code is deliberately made more intricate, less maintainable or semantically fragile **to obtain a claimed speed or resource improvement**, but the change has no credible measurement connecting it to a significant bottleneck or demonstrating an advantage on a representative workload. Examples include replacing a straightforward loop with opaque pointer arithmetic, hand-rolling an optimized helper despite a well-supported library operation, or introducing low-level memory tricks solely on the assumption they are faster.\n\nThe concern is an **unverified performance trade-off with real maintenance or correctness cost**, not the mere absence of microbenchmarks for otherwise clear code. McConnell describes actual tuning attempts that *slowed* execution despite a plausible theoretical speedup; the relevant compiler, hardware and workload determine the outcome.",
    "consequences": "- Extra branches, casts, bookkeeping or abstraction violations create more code to understand and validate without delivering a user-relevant benefit.\n- Compiler/runtime optimization can make the supposedly faster implementation slower.\n- An optimization can improve a microbenchmark while worsening overall throughput, latency, memory usage or tail behavior.\n- The change makes future correctness fixes and performance retuning riskier.",
    "detection": "1. Identify a code path whose unusual complexity is **explicitly motivated by performance**: comments, PR descriptions, commit messages, benchmarks or competing implementation alternatives. Avoid inventing the performance motivation.\n2. Establish the relevant performance contract: throughput, latency percentile, CPU, memory, energy, size or another measurable quantity, and representative supported load.\n3. Inspect profiling or benchmark evidence that the path is a meaningful hotspot and that the changed code improves the metric relative to the previous/simple implementation, with comparable inputs, environments and variance.\n4. Assess whether the added complexity carries a concrete maintenance, validation, correctness, portability or API cost; a clear optimization using a standard library does not need a special benchmark to be accepted.\n5. Verify whether broader algorithmic, caching, I/O or architectural changes would dominate the proposed local optimization. Do **not** prescribe a specific low-level operation as universally faster: 2004 performance tables are not current platform guarantees.\n\n**Overlap:** `PERF-004` concerns cache overhead exceeding its value; `CC-064` concerns a particular refactor that discards early termination; `CC-044` concerns concurrency introduced without workload evidence. Prefer those where the mechanism matches; use this signal for the broader **unsupported performance-justified complexity trade-off**.",
    "remediation": "Restore the simpler implementation unless a meaningful measured advantage justifies the complexity. Where performance genuinely matters, preserve a reproducible baseline and representative benchmark, profile to identify actual hotspots, isolate each tuning change, and verify performance **and** behavioral equivalence after the change. Document only non-obvious platform-specific constraints that subsequent maintainers will need to preserve.",
    "exceptions": "A well-established complexity improvement with provable asymptotic benefit and clear code may not require microbenchmarking. Specialized low-level implementations may be justified by hardware requirements, memory limits, deterministic timing or externally validated performance evidence even when a local benchmark is temporarily unavailable. Do not demand production profiling of unreleased code or punish straightforward efficiency improvements.",
    "supportingPublications": [
        "code-complete-2e"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = ['code-complete-2e'];
export default signal;
