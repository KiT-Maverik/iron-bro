import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed agent-workflow source signals/skills/SK-030.md; no author-set database ID. */
const signal = {
    slug: 'skills-overlapping-skill-ownership',
    name: 'Overlapping Skill Ownership',
    summary: 'Multiple skills claim identical duties without clear precedence.',
    source: 'ai',
    category: SignalCategoryCode.AIE,
    areas: ['agent-skills'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: 'Multiple skills claim responsibility for the same step without precedence.',
    consequences: '- Agents receive conflicting guidance and duplicate actions.',
    detection:
        'Compare skill responsibilities for duplicated ownership or missing precedence.\n\n**Review procedure:** Compare two applicable skill descriptions and workflow action lists on the same task. Identify an operation both claim to own, and inspect precedence, delegation and lifecycle rules to see whether executing both causes duplicate comments, conflicting edits, mismatched quality gates or divergent authority. Background thematic overlap is insufficient; confirm ambiguous execution responsibility. SK-012 covers duplicative persona definitions rather than skill-level routing ownership.',
    remediation:
        'Give overlapping skills a canonical owner or explicit precedence and references.\n\nEstablish a canonical skill for each state-changing operation, with explicit delegation and references from adjacent skills. Retain specialized knowledge without independently implementing the same transition; test one ambiguous triggering task and its resulting routing.',
    exceptions:
        'Adjacent skills can intentionally share background concepts without duplicate authority.\n\nSpecialist skills may share a subject and complement each other when their outputs, scopes and decision rights remain distinct.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
