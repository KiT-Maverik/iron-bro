import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed agent-workflow source signals/skills/SK-019.md; no author-set database ID. */
const signal = {
    slug: 'skills-missing-decision-escalation',
    name: 'Missing Decision Escalation',
    summary: 'Agents take high-impact or irreversible decisions without clear human escalation rules.',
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
    problem: 'Agents make consequential architectural or security decisions without a defined escalation point.',
    consequences: '- High-impact changes can proceed without the needed human authority.',
    detection:
        'Check whether high-impact changes have explicit human decision gates.\n\n**Review procedure:** Read the checked-in agent policy, delegation contract and any release or deployment gate. Identify a reachable decision where an agent may alter security controls, delete records, merge unreviewed code, change data retention or select an incompatible architecture without required authority. Trace whether tool permissions and external approval already block the operation; an agent mentioning a high-risk choice is not the same as executing it. Check whether the action is genuinely outside its approved autonomy.',
    remediation:
        'Set clear escalation rules for security, architecture and irreversible changes.\n\nSpecify clear escalation thresholds by irreversibility, blast radius, disclosure, finance and security, and enforce them through trusted tool permissions or policy gates instead of prompt text alone where possible. Preserve a fast path for low-risk delegated work and state which user or reviewer can approve the exceptional action.',
    exceptions:
        'Low-risk choices within a delegated scope need no unnecessary human involvement.\n\nAn agent may safely make consequential decisions when the owner has explicitly delegated that scope and objective safeguards are in place. Excessive gatekeeping can itself be a workflow defect; distinguish it from SK-018.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
