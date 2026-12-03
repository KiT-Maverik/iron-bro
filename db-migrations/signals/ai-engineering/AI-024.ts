import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'long-running-agent-work-relies-on-ephemeral-runtime-state',
    name: 'Long-Running Agent Work Relies on Ephemeral Runtime State',
    summary:
        'An agent promises resumption or durable acceptance but keeps required progress, pending work or wakeup information only in evictable process memory.',
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['agent-workflows', 'infrastructure'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `An agent run, scheduled callback or delegated task may outlive its worker or container lifetime, but its continuation state resides only in local variables, an in-memory timer, a closure, a process-local queue or files that are lost when the runtime is recycled. The code acknowledges or schedules durable work without persisting enough information to reconstruct it. This is a lifecycle/state-ownership decision, not a one-off worker restart.`,
    consequences: `- Accepted tasks can disappear, restart from the wrong step or remain indefinitely pending after eviction or deployment.
- Users and operators can see success or a pending status with no recoverable work record.`,
    detection: `- Inspect the runtime lifecycle contract and the code paths that accept long-running tasks, schedule wakeups, wait for approval and checkpoint progress. Identify which state is stored durably and what is kept only in process-local memory or a temporary sandbox.
- Follow an interrupted or hibernated execution: is there a persisted task identity, terminal status, next activation trigger and enough state to resume or explicitly fail? An in-memory promise or ordinary timer is not a durable scheduler.
- Confirm that the application's product contract promises continuation or completion across process loss; use restart/eviction tests to corroborate the specific code path, not as a substitute for code evidence.`,
    remediation: `- Persist the minimum authoritative state and task identity before acknowledging durable acceptance, and use a supported durable queue, schedule, checkpoint or recovery mechanism.
- Define explicit resume versus restart behavior and recovery ownership, including reconciliation for work whose last side effect may already have committed.
- Keep transient caches, local buffers and execution-only state ephemeral; only the state needed to meet the actual continuation contract must survive.`,
    exceptions: `- Short-lived synchronous requests that legitimately fail when the worker terminates need not implement durable continuation.
- A platform-managed workflow, durable actor or container volume may already meet the requirement; evaluate effective guarantees. AI-008 concerns competing conversation-history owners; AI-010 concerns idempotent replay of effects, not missing durable work state.`,
    supportingPublications: [
        'agent05-developers-agentic-patterns-long-running-agents-gadgz4',
        'agent05-developers-concepts-durable-object-lifecycle-s5wjo5',
        'agent05-developers-concepts-harness-1v23t5n',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-cloudflare'] as const satisfies readonly SignalSetSlug[];
export default signal;
