import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/code-complete/CCOMP-019.md; the reference ID is provenance, not a database key. */
const signal = {
    "slug": "code-complete-invariant-hot-loop-work-recomputed-despite-measured-reuse-opportunity",
    "name": "Invariant Hot-Loop Work Recomputed Despite Measured Reuse Opportunity",
    "summary": "A verified critical loop repeatedly executes expensive work whose output stays constant across iterations, instead of using an equivalent reusable result.",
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
    "problem": "A **performance-critical loop** repeats a nontrivial computation, lookup, dereference or transformation whose result is invariant across iterations, even though it could safely be computed once in the appropriate enclosing scope. For example, a loop repeatedly reconstructs a complex coefficient from unchanged parameters or performs the same expensive lookup before processing each element. The repeated work is not already eliminated by the compiler/runtime, and a measured or otherwise credible resource impact makes reuse worthwhile.\n\nMcConnell discusses moving invariant work outside loops and reusing an unchanged value in nested-loop processing (Ch. 26 §§26.2–26.3). His examples show that measured benefits vary by language and compiler. **A syntactically repeated expression without proven runtime work or material cost is not a finding.**",
    "consequences": "- CPU or resource consumption grows with iteration count for a computation that should depend only on the enclosing operation.\n- Expensive repeated queries, conversions or allocations can inflate latency and energy use on a hot path.\n- Additional code obscures the distinction between per-element work and operation-level initialization.\n- Incorrectly performed manual hoisting can change behavior if the supposedly invariant expression has effects or depends on concurrent state.",
    "detection": "1. Identify a real hot path or performance requirement; profile, benchmark or inspect a credible measured bottleneck involving repeated loop work.\n2. Trace candidate operations and all of their inputs through the loop body and enclosing scopes. Establish that **their value, error behavior and relevant side effects are invariant** for the iterations being considered.\n3. Determine whether the compiler/JIT, ORM, cache or library already performs equivalent hoisting, memoization or batching. Source-level repetition alone does not establish repeated runtime expense.\n4. Compare a minimally changed version that computes the value once in the appropriate scope with the original on representative hardware and input sizes. Verify measured impact, correct outputs, ordering and error behavior.\n5. Distinguish from **PERF-002** (recomputation of shared content across independent HTTP requests), **PERF-004** (a cache with excessive overhead) and **CCOMP-013** (unsupported complexity introduced in the name of performance). The characteristic defect here is **costly invariant work inside one execution loop**.",
    "remediation": "Move a verified pure or otherwise safely reusable expression to the narrowest enclosing scope where its value is stable. Use a named local value, well-scoped memoization or a proven batch API when appropriate. Verify that initialization occurs only when required, especially if the original loop can execute zero times. Measure both implementations and retain the simpler one if differences are immaterial; preserve readable code and current error semantics.",
    "exceptions": "Cheap arithmetic, idiomatic property access, operations whose inputs may change during traversal, intentionally fresh timestamps/randomness, and side-effectful operations are not safe candidates for blind hoisting. The optimizer may already remove the cost. Hoisting can increase peak memory or perform unnecessary work on zero-iteration paths; an intentional per-iteration computation may be correct even if it looks invariant.",
    "supportingPublications": [
        "code-complete-2e"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = ['code-complete-2e'];
export default signal;
