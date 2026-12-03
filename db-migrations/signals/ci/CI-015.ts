import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source signals/ci/CI-015.md; independently assigned editorial identity. */
const signal = {
    slug: 'expensive-validation-before-cheap-validation',
    name: 'Expensive Validation Before Cheap Validation',
    summary: 'Costly checks run before fast checks that could reject invalid changes early.',
    source: 'ai',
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
        'A costly build or integration suite runs before inexpensive syntax, type or contract checks that are likely to reject the same revision. If those checks are on the critical path and their early failure could safely skip the expensive step, the pipeline spends resources without shortening useful feedback.',
    consequences:
        'For revisions failing a cheap prerequisite, workers may build and test artifacts that cannot be accepted, increasing wasted job-seconds and delaying the error a developer could have fixed first. Serializing all checks indiscriminately can also worsen the happy path; optimize against observed failure frequency and wall-clock cost.',
    detection:
        'Trace whether cheap blocking checks execute before costly ones.\n\nTrace job dependencies, explicit stages and elapsed execution for validation that cannot influence earlier failures. Confirm inexpensive syntax/type checks genuinely could reject the revision before costly integration builds, while accounting for cold-start costs and independent checks that benefit from parallelism.',
    remediation:
        'Sequence cheap blockers ahead of expensive checks when dependency and parallelism allow.\n\nRun safe inexpensive guards earlier, or structure dependent jobs to skip expensive work after failed prerequisites. Measure end-to-end latency and runner costs both for passing and failing revisions; avoid serializing independent jobs unnecessarily.',
    exceptions:
        'Parallel execution may beat strict sequencing when resources and fail-fast tradeoffs justify it.\n\nParallel expensive checks are reasonable when short feedback under low failure rates matters more than runner spend or scheduling barriers.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
