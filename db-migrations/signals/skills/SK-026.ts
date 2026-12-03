import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed agent-workflow source signals/skills/SK-026.md; no author-set database ID. */
const signal = {
    slug: 'skills-missing-decision-ownership',
    name: 'Missing Decision Ownership',
    summary: 'Responsibilities for architectural and process decisions are not assigned.',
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
    problem: 'No one is designated to approve conflicting architecture or policy choices.',
    consequences: '- Work stalls or proceeds under inconsistent assumptions.',
    detection:
        'Identify who owns unresolved architecture, governance and remediation decisions.\n\n**Review procedure:** Inspect decision-making workflow definitions, architecture records, code-owner policy and task instructions. Find a contested dependency, interface, privacy, scope or rollout choice for which no role can approve, reject or escalate, and trace the resulting stalled work or conflicting changes. A missing formal RACI matrix is not evidence when actual decision ownership is unambiguous from an existing team or project policy.',
    remediation:
        'Assign an accountable owner for disputed architecture and policy decisions.\n\nSpecify the accountable owner for high-impact architecture and process decisions and the escalation route when author/reviewer opinions differ; retain a lightweight recorded rationale at the canonical work item. Do not build unnecessary hierarchy for consensual small projects.',
    exceptions:
        'A small cohesive team may share decisions without formal hierarchy when agreement is clear.\n\nA cohesive small team may decide by explicit consensus. Established code owners or project maintainers can provide clear ownership without a separate role document.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
