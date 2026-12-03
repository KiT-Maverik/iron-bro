import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed agent-workflow source signals/skills/SK-027.md; no author-set database ID. */
const signal = {
    slug: 'skills-automatic-scope-expansion',
    name: 'Automatic Scope Expansion',
    summary: 'Agents fix unrelated problems during a focused task without authorizing extra scope.',
    source: 'ai',
    category: SignalCategoryCode.AIE,
    areas: ['agent-workflows', 'repository'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    description: 'Agents silently fix unrelated findings while executing a bounded request.',
    problem: 'An agent implements unrelated refactors discovered while handling a narrow request.',
    consequences: "- The diff becomes hard to review and may exceed the user's authorization.",
    detection:
        'Compare the implementation diff with the authorized task; identify unrelated changes that were not approved or essential to complete it.\n\n**Review procedure:** Compare the authorized issue/PR scope with each changed module and newly introduced behavior. Identify unrelated refactors, dependency replacements, tooling changes or repository-wide rewrites that were neither essential to meet the request nor separately approved. Review the rationale and test evidence for claimed necessity. Do not flag required small compatibility fixes or minimal incidental formatting as unauthorized expansion.',
    remediation:
        'Report unrelated findings and request approval before expanding scope.\n\nLimit the patch to requested outcomes and indispensable supporting fixes. Record independent findings in the issue/PR and request explicit scope authorization before larger unrelated changes; make follow-up PRs when necessary. Preserve rollback/reviewability with focused commits and tests.',
    exceptions:
        'Small essential collateral fixes may be needed to complete the requested change safely.\n\nA tightly related bug fix or compatibility change may be essential to complete the authorized task safely. An explicitly broad cleanup mandate permits larger scope.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
