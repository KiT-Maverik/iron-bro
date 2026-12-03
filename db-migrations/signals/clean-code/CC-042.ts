import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-042.md; database identity is allocated on import. */
const signal = {
    slug: 'oversized-critical-section-creates-avoidable-contention',
    name: 'Oversized Critical Section Creates Avoidable Contention',
    summary:
        'A lock covers unrelated or blocking work beyond the state invariant it protects, unnecessarily serializing safe concurrent operations.',
    source: 'ai',
    category: SignalCategoryCode.PRF,
    areas: ['backend', 'database'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Code holds a shared lock, transaction lock or exclusive resource while performing work that does not need protection, such as network I/O, CPU-heavy parsing, presentation formatting, or calls into uncertain external code. Only a small state transition genuinely requires mutual exclusion, but the larger region forces unrelated requests to wait. The source illustrates keeping the short iterator/queue coordination separate from slow page fetching. The issue is **avoidable contention with preserved correctness**, not a demand for microscopic locks.',
    consequences:
        '- Tail latency and throughput degrade as concurrent work is serialized behind slow operations.\n- Slow I/O or callbacks under lock amplify timeouts and can contribute to resource exhaustion or deadlock.\n- Test conditions with only one worker may hide production contention.',
    detection:
        'Chapter 22 explains that protecting necessary critical sections is mandatory for state correctness, but enclosing work beyond the indivisible invariant increases lock contention. Do not shorten a transaction if doing so would split a required atomic state change: first identify the protected invariant and feasible independent work.\nIdentify the resource and invariant protected by a specific lock, then map everything performed while it is held. Look for blocking calls, allocations, parsing, sleeps and unrelated operations that could execute after acquiring a snapshot or before entering the critical section. Confirm with contention profiles, timing under representative load, or a clear argument that the lock unnecessarily encloses independent work. Verify that moving code outside cannot create stale reads, reorder observable operations or split an atomic requirement. Distinguish from **CC-016** (insufficient protection), **CC-038** (circular wait) and **CC-039** (inadequate concurrency bounds). A long but truly atomic state transition may need its whole region protected.',
    remediation:
        'Define the minimal indivisible state operation, acquire the lock only for that operation and release it before independent I/O or expensive processing. Consider immutable snapshots, narrow atomic primitives, partitioned locks or owner-serialized message processing when they simplify safety. Use existing concurrency utilities and compare correctness plus measured contention before/after. Avoid moving work out of a transaction if it must remain committed atomically.',
    exceptions:
        'Transactions that must protect a multi-step invariant, unique external side effects requiring fencing, and strictly serialized device protocols may need larger critical regions. A lock with no realistic contention or a short low-cost operation should not trigger optimization merely for style.',
    supportingPublications: ['clean-code-1e', 'clean-code-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-code-1e', 'clean-code-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
