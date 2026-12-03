import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed agent-workflow source signals/skills/SK-031.md; no author-set database ID. */
const signal = {
    slug: 'skills-acceptance-criteria-misread-as-implementation-requirements',
    name: 'Acceptance Criteria Misread as Implementation Requirements',
    summary:
        'An agent interprets a required property of the output as a mandate to implement a new mechanism for verifying or enforcing it.',
    source: 'human',
    category: SignalCategoryCode.AIE,
    areas: ['agent-workflows', 'tooling'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'An agent treats an acceptance criterion as a request to build enforcement infrastructure even though the criterion only specifies what the deliverable must satisfy.',
    consequences:
        '- Unrequested tooling expands scope, introduces maintenance and failure modes, and distracts from producing the required deliverable.',
    detection:
        "Compare the original instruction with the delivered implementation. Identify new enforcement machinery that was neither requested nor necessary to meet the output contract. Check whether the existing validation command could establish the required result.\n\nDistinction: TL-001 concerns unnecessary AST processing, TL-003 concerns redundant validation at an existing boundary, and TL-004 concerns reinvention of standard tooling. This record concerns the agent's misinterpretation of the requested outcome, regardless of whether the new mechanism duplicates an existing check.\n\n**Review procedure:** Compare the exact acceptance criterion, task authorization and implementation diff. Identify any new parser, generator, CI checker or enforcement mechanism that was created merely because output must satisfy a property. Check the existing verification path and demonstrate it could establish that property without the new machinery. Distinguish a necessary missing gate explicitly in scope from a misread outcome; also separate TL-001, TL-003 and TL-004 tool-reinvention concerns.",
    remediation:
        'Treat acceptance criteria as properties to satisfy and verify using established tools. Implement new enforcement only when explicitly required or when a material gap is established and the proposed scope is agreed.\n\nTranslate acceptance criteria into deliverable requirements and evidence checks first. Produce the requested output and run existing type, lint or contract validations; propose new enforcement tooling only after a verified coverage gap and explicit owner approval. Remove unrequested complexity with focused regression checks when safe.',
    exceptions:
        'New validation or enforcement may be appropriate when it is an explicit deliverable or an existing check cannot establish a required invariant.\n\nA new independent validator may be required by the contract or by a demonstrable undetected risk. The key distinction is that authorization to satisfy an output property does not automatically authorize inventing additional infrastructure.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
