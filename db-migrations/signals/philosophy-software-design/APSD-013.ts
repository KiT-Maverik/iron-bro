import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/philosophy-software-design/APSD-013.md; source ID is provenance, not a database key. */
const signal = {
    "slug": "philosophy-software-design-redundant-work-on-a-demonstrably-critical-execution-path",
    "name": "Redundant Work on a Demonstrably Critical Execution Path",
    "summary": "Repeated guards, shallow call hops or avoidable intermediate operations burden a proven hot path without protecting a distinct invariant.",
    "source": "ai",
    "category": "PRF",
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
    "problem": "A frequently executed, performance-sensitive operation redundantly rechecks the same condition or repeats mechanical work across nested helpers. Each layer adds a guard, allocation attempt, temporary result or delegated call that contributes little to the normal successful path. In the book's RAMCloud Buffer example, sequential layers repeatedly test available allocation space while a new allocation is created before trying to extend the last chunk. This is a **measurable critical-path design issue** when the repeated work makes an important workload slower; redundant-looking conditionals on a cold path do not qualify.",
    "consequences": "- Small repeated costs multiply across high-frequency operations, increasing CPU use, latency or resource consumption.\n- Calls and return-value checks obscure the direct operation and make optimization harder to reason about.\n- Future refactoring may add more defensive steps without clear ownership of the relevant invariant.",
    "detection": "1. Establish that the operation is genuinely critical through a representative profile, execution frequency, microbenchmark, published budget or justified cost model. Without that context, mark the concern as a hypothesis rather than claiming a defect.\n2. Trace one _normal-case_ invocation through branches, call boundaries and allocations. Record where the same invariant is checked twice, the same result recomputed, or an avoidable intermediate operation performed.\n3. Verify that the guards really express equivalent conditions and are not independently necessary for trust, concurrency, memory safety, or different caller contracts. Inspect how compilers/JITs, inlining, caching and allocation strategies affect runtime cost.\n4. Compare a proposed simpler path against realistic baseline measurements and correctness tests. A second guard alone is not evidence of meaningful cost, and a call hop may be optimized away.\n5. Separate the specific hot-path overhead from APSD-001 (abstraction depth broadly), APSD-007 (unnecessary special-state representation), and unmerged CC-064 (refactor losing early termination). Report one primary root cause.",
    "remediation": "Move the common-case operation behind a cohesive owner and collapse genuinely equivalent tests or forwarding steps when they provide no independent guarantee. Where safe, use an invariant or compact cached state to make the normal path simple, and direct unusual cases to a slower explicit branch. Preserve checks at trust boundaries, concurrent state transitions and alternative callers. Benchmark before and after, and weigh added cache synchronization or duplicated state against the actual speedup.",
    "exceptions": "Safety checks, concurrency synchronization, fault isolation and distinct contract enforcement can justify repeated-looking guards. Modern compilers may eliminate a call or duplicated comparison. In a low-frequency or I/O-bound path, such changes may be noise relative to network/storage latency. Do not flatten meaningful abstractions or weaken correctness for a microbenchmark gain without product relevance.",
    "supportingPublications": [
        "a-philosophy-of-software-design"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = ["a-philosophy-of-software-design"];
export default signal;
