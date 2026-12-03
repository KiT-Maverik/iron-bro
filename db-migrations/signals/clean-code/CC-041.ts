import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-041.md; database identity is allocated on import. */
const signal = {
    slug: 'concurrent-coordination-prevents-forward-progress',
    name: 'Concurrent Coordination Prevents Forward Progress',
    summary:
        'A scheduling or synchronization policy causes starvation or livelock, repeatedly favoring some participants or retrying without completing useful work.',
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['backend'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Concurrent workers remain runnable or continue retrying but fail to complete a required operation because another class of workers is perpetually favored, or because participants repeatedly acquire/release resources in mutually frustrating patterns. The book distinguishes **starvation** (a participant is denied progress for an excessive time) from **livelock** (participants are active but repeatedly make no useful progress). An example is a readers-writers policy that admits an endless stream of readers while a pending writer never obtains access.',
    consequences:
        '- Some requests or jobs experience unbounded waiting despite apparently healthy throughput or CPU activity.\n- Busy retry loops can burn CPU and worsen congestion without making progress.\n- Alerts based only on crashes or global throughput miss a minority of starving tasks.',
    detection:
        "The second edition's readers/writers model explains why continuous readers can starve writers, while favoring writers too aggressively can reduce throughput. Compare the application's required progress and latency guarantees against its priority policy; a deliberately limited priority class is not starvation merely because scheduling is not FIFO.\nIdentify a concrete service-level or domain progress requirement, the contenders, scheduling/fairness policy and resources they need. Examine whether a continuous stream of one request type can prevent another from completing, or whether retries repeatedly revert one another's progress. Trace queue prioritization, lock fairness, timeout/retry loops and wake-up conditions under realistic load; measure waiting-time distribution and completion, not just overall throughput. **Confirm** a reachable lack of progress, not merely a non-FIFO scheduler. Distinguish from **CC-038** (cyclic deadlock with held exclusive resources) and **CC-039** (unbounded resource pressure). A system intentionally prioritizing urgent tasks within documented limits is not automatically unfair.",
    remediation:
        'Define progress/fairness guarantees aligned with the workload: bounded wait, fair or aging queues, write intent gates, bounded exponential backoff with jitter, a single owner coordinating access, or explicit arbitration. Instrument per-class latency and timeouts and test progress under sustained load from all classes. Review throughput and tail-latency trade-offs; strict fairness may reduce peak throughput.',
    exceptions:
        'Best-effort background tasks, documented priority classes, and admission policies that intentionally defer low-priority work can be valid when bounded resource and progress expectations are clear. A rare retry is not livelock, and a slow task is not necessarily starved; establish an actual scheduling dependency before reporting.',
    supportingPublications: ['clean-code-1e', 'clean-code-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-code-1e', 'clean-code-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
