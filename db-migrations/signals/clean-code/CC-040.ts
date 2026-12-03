import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-040.md; database identity is allocated on import. */
const signal = {
    slug: 'concurrent-shutdown-leaves-workers-permanently-blocked',
    name: 'Concurrent Shutdown Leaves Workers Permanently Blocked',
    summary:
        'Stopping producers, consumers or parent tasks fails to release waiting workers, preventing a system from completing its shutdown contract.',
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
        'A system tells concurrent workers to stop but fails to wake tasks blocked on a queue, condition, lock, latch, socket, future or unavailable producer. A parent then waits indefinitely for children to finish or tears down a resource while children still need it. The book illustrates a producer/consumer pair where the producer exits while the consumer remains waiting for work. The defect is **a missing termination and wake-up path in a supported shutdown lifecycle**, not merely a long-running worker.',
    consequences:
        '- Deployments, process termination and test cleanup can hang indefinitely.\n- Waiting tasks retain sockets, threads, connections or memory during shutdown.\n- Forced termination may interrupt durable work without a defined recovery or checkpoint policy.',
    detection:
        "Chapter 22's shutdown example stops a producer while a consumer remains blocked waiting for its next message, leaving the parent unable to finish. Examine the precise wake-up and cancellation behavior of each blocking wait; a long but bounded drain under an intentional graceful-stop contract is not a defect.\nIdentify how the system enters shutdown, who owns workers, how outstanding work is drained or cancelled and which waits may still be blocked. Trace the order of producer termination, consumer notification, queue closure, cancellation signaling, resource disposal and parent joins. Construct a shutdown interleaving while consumers have no work, a task is blocked or a dependency is slow. **Confirm** that a wait can remain unresolved or a required resource can be disposed before its user finishes. Distinguish from **CC-018** (general temporal operation dependencies) and **CC-038** (a circular resource acquisition deadlock).",
    remediation:
        'Use a documented lifecycle protocol with explicit cancellation or queue close semantics, wake-up/poison messages where suitable, ordered draining and bounded joins. Ensure blocking operations respond to cancellation or timeouts and resources remain available until dependents stop. Propagate failure to parent tasks and define what happens to unfinished work. Test shutdown at idle, under load and while a worker is blocked; avoid relying on arbitrary sleeps as proof of completion.',
    exceptions:
        'Some systems are intentionally terminated externally and do not promise graceful shutdown. Persistent jobs may intentionally wait for committed work until a documented deadline. An indefinite wait can be valid for a service designed never to stop normally, but it must not silently contradict a supported stop/redeploy contract.',
    supportingPublications: ['clean-code-1e', 'clean-code-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-code-1e', 'clean-code-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
