import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Agent-workflow signal derived from signals/skills/SK-005.md; PostgreSQL owns UUID/index. */
const signal = {
    slug: 'skills-unbounded-workflow-loops',
    name: 'Unbounded Workflow Loops',
    summary: 'Agent workflow stages can repeat indefinitely without bounds, escalation, or exit criteria.',
    source: 'human',
    category: SignalCategoryCode.AIE,
    areas: ['agent-workflows'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'An agent repeatedly revisits earlier stages without distinguishing blocking defects from optional improvements or defining a stopping condition.',
    consequences: '- Repeated cycles waste work and may never reach a decision.',
    detection:
        'Locate unbounded retry loops lacking stop rules, escalation or recovery.\n\n**Confirmatory review:** Trace the stage graph and retry/escalation transitions in actual agent instructions or automation code. Find a reachable return edge that admits another iteration without a severity threshold, attempt budget, bounded progress condition or owner decision. Replay the path for an optional reviewer suggestion; confirm that the workflow can cycle without producing acceptance or a tracked follow-up. Legitimate iterative improvement is not defective when the cycle has an effective stop or human-controlled continuation.',
    remediation:
        'Define bounded rework cycles, severity-based return conditions, stage exit criteria and escalation. Record non-blocking improvements separately.\n\nBound retries by type and consequence, not arbitrary scores alone. Permit blocking defects to return to implementation, route optional improvements to follow-up, and define both acceptance and escalation conditions. Persist the reason for each loop so the next review can test what changed.',
    exceptions:
        'Long-lived monitoring can run indefinitely when each iteration is bounded and intentional. Iterative scientific exploration and bounded feedback-driven refinement may revisit stages; the issue is absence of a meaningful termination or escalation path.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
