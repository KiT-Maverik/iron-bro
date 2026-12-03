import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed agent-workflow source signals/skills/SK-029.md; no author-set database ID. */
const signal = {
    slug: 'skills-missing-skill-applicability-criteria',
    name: 'Missing Skill Applicability Criteria',
    summary: 'Skills do not say when their use is appropriate or inappropriate.',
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
    problem: 'Skill descriptions lack reliable conditions for applicability.',
    consequences: '- Agents load or invoke workflows in inappropriate situations.',
    detection:
        "Review skill triggers for clear inclusion and exclusion criteria.\n\n**Review procedure:** Read the skill's discoverability metadata, trigger phrases, expected inputs and scope exclusions. Test two concrete tasks: one that must invoke the skill and one adjacent but inappropriate task; see whether both match its stated trigger or the correct one is missed. Determine if the ambiguity causes unwanted tool access, repeated instructions or inappropriate workflow selection. A deliberately broad general-purpose skill is valid when priority and boundaries are otherwise clear.",
    remediation:
        'Define clear triggers, non-triggers and expected inputs for each skill.\n\nDocument positive triggers, non-triggers, prerequisites, relevant project surfaces and expected outputs. When skills overlap, provide routing or precedence rules with one canonical owner for the action; avoid brittle keyword-only matching when task semantics are required.',
    exceptions:
        'General-purpose skills may deliberately have broad applicability with unambiguous priority.\n\nA foundational skill may intentionally apply across many tasks; it need not enumerate every possible non-trigger when its scope and priority are unmistakable.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
