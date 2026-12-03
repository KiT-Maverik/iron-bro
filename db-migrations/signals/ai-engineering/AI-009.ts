import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'parallel-coding-agent-orchestrator-lacks-write-ownership-and-integration-checks',
    name: 'Parallel Coding-Agent Orchestrator Lacks Write Ownership and Integration Checks',
    summary:
        'A coding-agent orchestrator assigns overlapping edits without enforced ownership, conflict detection or integrated verification.',
    source: 'ai',
    category: SignalCategoryCode.EFC,
    areas: ['agent-workflows', 'repository'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `The application workflow or agent-harness configuration starts parallel coding workers over shared or interdependent files without defining edit ownership, isolation, merge coordination or verification of the combined result. Worker success messages are treated as proof of successful integration. A one-off merge conflict is a symptom; the code-level candidate is the **missing coordination contract in the orchestrator**.`,
    consequences: `- Competing edits can overwrite or invalidate each other, while individually passing checks miss merged integration failures.
- Coordination overhead and merge churn may erase the benefit of parallelism.`,
    detection: `- Inspect agent orchestration scripts, shared worktree layout, job definitions, task partitioning and merge hooks. Determine where workers can write, whether collisions are detected and who is responsible for integrating outputs.
- Inspect checks run on the **combined result**, not only each worker's branch or generated patch. Confirm a plausible shared-write or interface-change collision that the integration path does not catch.
- Use a controlled overlapping-edit fixture if necessary. Do not report an engineering signal merely because two agents work on one project or because a human integration conflict occurred once.`,
    remediation: `- Define scoped edit ownership and shared interface contracts, or isolate workers via branches/worktrees and perform deliberate merge/conflict resolution.
- Run type, build, test and relevant integration checks on the final combined artifact. Reduce concurrency for tightly coupled work if coordination outweighs its benefit.`,
    exceptions: `- Read-only research and independent disjoint tasks can be parallelized without elaborate integration infrastructure.
- Standard merge isolation and post-merge CI may already be sufficient. This is a signal about coding-agent orchestration artifacts, not ordinary team coordination policy.`,
    supportingPublications: [
        'agent05-www-research-multiagent-systems-1s57zbg',
        'agent05-www-research-effective-harnesses-for-long-running-agents-1n2m1s1',
        'agent05-www-research-multi-agent-research-system-ygatha',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-anthropic'] as const satisfies readonly SignalSetSlug[];
export default signal;
