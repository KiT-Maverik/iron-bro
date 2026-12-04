import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed agent-workflow source signals/skills/SK-024.md; no author-set database ID. */
const signal = {
    slug: 'skills-unnecessary-multi-agent-handoffs',
    name: 'Unnecessary Multi-Agent Handoffs',
    summary: 'Simple work is split among agents with excessive coordination and context transfer.',
    source: 'ai',
    category: SignalCategoryCode.EFC,
    areas: ['agent-workflows'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: 'A small task is broken into many agents without a useful independence or specialization benefit.',
    consequences: '- Handoff overhead and repeated context dominate the actual work.',
    detection:
        'Compare multi-agent handoff overhead with independent specialization or review value.\n\n**Review procedure:** Trace a concrete task across agent boundaries and count the actual handoffs, reconstructed context, duplicate investigations and coordination artifacts. Determine whether the subdivisions required distinct expertise, parallelizable work, incompatible access contexts or independent acceptance. Compare against one agent completing the task with the same quality constraints. Do not call parallel work waste merely because there are several agents; show materially avoidable overhead or inconsistent ownership.',
    remediation:
        'Use separate agents only where specialization, parallelism or independent review is valuable.\n\nKeep tightly coupled low-risk work with a single accountable agent and split only independent, substantial or separately auditable responsibilities. Where delegation is justified, define concise inputs, outputs, owners and integration contracts and preserve independent review when required.',
    exceptions:
        'Parallel agents may be efficient for genuinely independent heavy tasks.\n\nParallel specialist reviewers, independent security validation, lengthy disjoint content batches and access-separated duties can justify extra handoffs despite coordination cost.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
