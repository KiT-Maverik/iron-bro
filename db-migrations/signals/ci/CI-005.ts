import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Agent 06 editorial seed from signals/ci/CI-005.md. */
const signal = {
    slug: 'unnecessary-sequential-execution',
    name: 'Unnecessary Sequential Execution',
    summary:
        'Independent jobs or work items within a job run sequentially when safe, useful parallel execution or sharding is available.',
    source: 'human',
    category: SignalCategoryCode.EFC,
    areas: ['ci-cd'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Independent jobs or work items within a job are serialized despite safely parallelizable inputs and dependencies. A common upstream dependency does not by itself require its independent consumers to execute sequentially once their required inputs are available.',
    consequences:
        'Independent jobs serialized behind one another extend the pipeline critical path even when runners could execute them concurrently. A slow nonblocking target can therefore delay the first actionable failure or confirmation of a revision. Parallelism itself has overhead and may be constrained by scarce runner capacity, so the avoidable delay must be demonstrated.',
    detection:
        'Map dependencies between jobs and between individual build or test tasks inside each job. Inspect serial loops, workspace builds, matrix configuration and shard boundaries. Identify work items that can execute independently after required inputs are available; compare measured wall-clock latency, runner availability and compute cost before recommending a split.',
    remediation:
        'Run independent jobs or work items concurrently using appropriate matrices, shards or dependency-aware task scheduling. Preserve true dependencies and isolation; choose shared prerequisite builds or per-shard builds according to measured cost and reliability rather than assuming one strategy is always faster.',
    exceptions:
        'Serial execution can be justified by true dependency ordering, unsafe shared mutable state, runner limits or disproportionate parallelization overhead. Independent downstream consumers need not be serialized merely because they share an upstream dependency.',
    supportingPublications: ['software-engineering-at-google'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['software-engineering-at-google'] as const satisfies readonly SignalSetSlug[];
export default signal;
