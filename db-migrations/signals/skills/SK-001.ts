import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Agent-workflow signal derived from signals/skills/SK-001.md; PostgreSQL owns UUID/index. */
const signal = {
    slug: 'skills-blind-requirement-implementation',
    name: 'Blind Requirement Implementation',
    summary: 'An agent builds a requested mechanism without questioning whether its premise or design is sound.',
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
        'A requested technical mechanism is treated as an unquestionable requirement instead of evaluating the underlying goal.',
    consequences:
        '- An agent can correctly implement an unnecessary or architecturally harmful solution, accumulating infrastructure, security and maintenance costs that a simpler design could avoid.',
    detection:
        'Compare the implemented mechanism with the actual goal, alternatives and existing architecture.\n\n**Confirmatory review:** Inspect the original goal, the proposed mechanism, task instructions, design review and implementation diff. Find a concrete decision point where the mechanism was accepted without checking constraints, reusable alternatives and authorization/trust boundaries, and where an alternative could meet the same objective with materially lower cost. Compare the implemented risk and complexity with that alternative. Do not claim that omitting a written alternatives table is itself a defect, or reject a mechanism that was already a binding architectural decision.',
    remediation:
        'Separate the goal from the proposed mechanism; compare simpler architectural alternatives and their trust boundaries. Present material trade-offs before implementing, and explicitly record the selected architectural decision when agreed.\n\nBefore implementing, restate the outcome separately from the suggested mechanism and compare credible alternatives on complexity, security, compatibility and long-term ownership. Record any binding user or architecture decision, then implement the selected route; do not introduce unrequested design workshops for a trivial change.',
    exceptions:
        'Specific implementation choices may be binding contractual or regulatory requirements. A specific mechanism can also be required by a compatibility promise, threat model or explicit owner decision; the reviewer should not override such a choice just because another solution appears simpler.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
