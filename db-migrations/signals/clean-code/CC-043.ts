import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-043.md; database identity is allocated on import. */
const signal = {
    slug: 'concurrency-tests-never-explore-relevant-interleavings',
    name: 'Concurrency Tests Never Explore Relevant Interleavings',
    summary:
        'A concurrent-state contract is tested only through serial or one-schedule execution, leaving a credible unsafe thread interleaving unchallenged.',
    source: 'ai',
    category: SignalCategoryCode.TST,
    areas: ['tests'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Tests for state used by concurrent workers exercise only one worker, sequential scheduling, or a single stable run, even though correctness depends on several operations interleaving in a particular safe way. The book shows that an unsafe shared increment can pass repeated tests because the failing schedule is rare. The signal is a **specific, credible scheduling-sensitive contract left untested**, not a requirement to add flaky stress tests everywhere.',
    consequences:
        '- Lost updates, illegal state transitions, missed wake-ups and shutdown bugs reach production despite green tests.\n- Repeating the same deterministic schedule may reinforce false confidence without testing different orderings.\n- Rare failures are misdiagnosed as unrelated infrastructure noise.',
    detection:
        "Chapter 22 recommends running meaningful concurrency checks with different worker counts, target platforms and deliberately varied scheduling, and describes test-only 'jiggling' around candidate interleaving points. Treat a passing randomized run as probabilistic evidence rather than proof of correctness; prefer a controlled reproducer for a plausible unsafe schedule. Do not leave diagnostic sleeps or yields in production hot paths. Investigate one-off concurrent failures before attributing them to platform noise.\nIdentify an actual concurrent contract and the relevant shared state, including a possible unsafe interleaving or progress failure. Read the tests: do they overlap tasks at the meaningful point, exercise load/worker variations or control scheduling deterministically? Check available model checking, thread sanitizers, instrumentation, barriers, stress/Monte Carlo tests and real target-platform execution. Chapter 5 of the second edition criticizes an example that starts 25,000 threads in the hope of provoking a race: massive thread creation alone does not establish that the relevant unsafe interleaving was exercised. Check whether the test actually coordinates workers at the contention point; bounded randomized scheduling is only supplementary evidence. Confirm that current tests lack evidence for the credible schedule; do not infer a defect from a low iteration count alone. Distinguish from **CC-016** (an observed/provable unsafe state transition), **TE-019** (unresolved flaky failures concealed by retries), and **CC-023** (general missing behavioral protection). Avoid duplicate findings for one confirmed race.",
    remediation:
        'For a credible but **unconfirmed** scheduling risk, add or improve tests that exercise the relevant interleaving before recommending a production fix. Use barriers, controlled schedulers, test hooks or deterministic model exploration to make the ordering reproducible. **If an unsafe transition is confirmed**, repair the production invariant with suitable atomicity or coordination, and retain a test that fails for the previous behavior. Do not change correct production synchronization solely because a test is missing. Supplement with bounded stress and varied worker counts/loads/platforms when practical, logging seeds, schedules and environmental conditions for reproducibility. Keep test-only perturbation out of production hot paths. Treat a passing stress test as risk reduction, not proof that all schedules are safe.',
    exceptions:
        'Pure functions, thread-confined state, independently verified atomic primitives and types that prevent shared mutation may need no custom concurrency test. Very low-risk parallel loops with immutable inputs can be adequately checked with ordinary outcome assertions; uncontrolled sleeps alone are not sound coverage.',
    supportingPublications: ['clean-code-1e', 'clean-code-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-code-1e', 'clean-code-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
