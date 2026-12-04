import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-064.md; database identity is allocated on import. */
const signal = {
    slug: 'performance-critical-refactor-discards-early-termination',
    name: 'Performance-Critical Refactor Discards Early Termination',
    summary:
        'A refactor splits a hot-path traversal into separate full scans, losing a previously available early exit and repeatedly processing data that no longer affects the result.',
    source: 'ai',
    category: SignalCategoryCode.PRF,
    areas: ['backend'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "A code-clarity refactor separates one scan into multiple passes with independently named helpers, but at least one new pass must process **all** elements even when the original algorithm stopped as soon as a decisive condition was found. The extra work occurs repeatedly on a path whose **actual product requirement** is sensitive to throughput, latency, CPU budget or resource consumption. The refactor may preserve all functional answers while materially degrading an important nonfunctional contract.\n\nIn the appendix debate, John Ousterhout identifies this in Robert C. Martin's first rewrite of the prime generator: splitting an early-exiting composite check into a full `increaseEachPrimeMultipleToOrBeyondCandidate` pass followed by a test pass increases work. Ousterhout reports **5–10 times more loop iterations** and **3–4 times slower overall execution** in that particular benchmark. Martin accepts the issue and adjusts the code; later timings differ. Those measurements are **reported within the authors' debate**, not independently reproduced by Iron Bro, and are not generic performance ratios.",
    consequences:
        '- Work that previously terminated on a common match now scans all remaining entries, possibly on every request or item.\n- Runtime or cost regressions escape ordinary functional assertions because outputs remain equal.\n- A formerly acceptable algorithm violates supported response-time, throughput or energy budgets, or introduces avoidable pressure on other workloads.',
    detection:
        'Locate a real hot path or contractually performance-sensitive operation and compare the before/after control flow. Specifically check whether a previously short-circuited loop, `find`, `some`, predicate, search or validation pipeline was replaced by an unconditional map/foreach/update scan **followed by** a second query. Show a feasible representative input where an early decisive result is common but the new pass still touches the full collection. Estimate changed iteration counts, input sizes and repeated-call frequency; where feasible, benchmark equivalent workloads with warmup and consistent environment, then compare outcomes with a stated latency/throughput/resource budget.\n\nFor the appendix example, identify the lost early exit before recommending that the helpers be rejoined. A second traversal **alone** is not sufficient: vectorization, batching, cache locality, simpler code, better parallelism or required full-state updates can offset its cost. Distinguish **CC-037** (a substantial refactor lacks trustworthy regression verification) and **CC-044** (unvalidated introduction of concurrency). This signal requires a concrete early-termination opportunity, a newly unconditional traversal, and meaningful cost in a relevant workload; avoid duplicate findings for the same regression.',
    remediation:
        'Restore early termination or combine the dependent passes where doing so preserves intended invariants. Where genuinely independent steps need separate helpers, provide a single traversal orchestration with explicit state ownership or a carefully justified cached result; avoid forcing a generic abstraction for two inseparable operations. Add performance regression coverage at the appropriate level, such as a representative benchmark, allocation/iteration budget, or measured integration SLO, alongside functional tests. Verify the new structure and performance with realistic input distributions.',
    exceptions:
        'Multiple passes are reasonable when every element must be updated, when they improve clarity without material runtime impact, or when vectorized/library operations outperform a hand-written early exit. A small input, cold maintenance path or infrequent administrative task may prioritize readability. An early exit may be incorrect if later elements affect a required invariant or side effect. Do not diagnose this signal based solely on loop count, method count or the fact that code was extracted; **relevant measured or strongly evidenced cost** is required.',
    supportingPublications: ['code-complete-2e', 'clean-code-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['code-complete-2e', 'clean-code-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
