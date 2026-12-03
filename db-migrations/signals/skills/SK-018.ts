import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed agent-workflow source signals/skills/SK-018.md; no author-set database ID. */
const signal = {
    slug: 'skills-unnecessary-human-confirmation',
    name: 'Unnecessary Human Confirmation',
    summary: 'Safe routine operations require repeated human approvals without material benefit.',
    source: 'ai',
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
        'Routine reversible choices repeatedly demand user approval despite clear preauthorization and constraints.',
    consequences: '- Work stalls on decisions with little material risk.',
    detection:
        "Look for routine reversible actions repeatedly escalated despite prior authorization.\n\n**Review procedure:** Inspect the workflow instructions and tool permission boundaries for concrete prompts requesting human consent. For each repeated prompt, identify the action's reversibility, cost, data exposure, prior authorization, and whether the scope is already bounded by task instructions. Demonstrate repeated avoidable blocking turns for safe routine actions (such as local formatting or an authorized scoped test). Do not classify approval for destructive, external or privileged operations as waste solely because it interrupts the agent.",
    remediation:
        'Authorize bounded routine operations in advance and ask only for consequential ambiguity.\n\nDefine a bounded autonomy policy for routine local and reversible steps and keep separate explicit approval gates for irreversible writes, purchases, production deployments, disclosure, security policy changes and scope expansion. Record when prior permission expires or context changes; provide a concise rationale when the human must decide.',
    exceptions:
        'Approval remains required for irreversible, privileged or financially meaningful actions.\n\nLegal, organizational, security or product constraints can require confirmation even for technically reversible actions. A decision that changes user-visible behavior or cost may merit consent despite easy rollback.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
