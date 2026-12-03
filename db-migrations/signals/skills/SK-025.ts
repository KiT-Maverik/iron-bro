import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed agent-workflow source signals/skills/SK-025.md; no author-set database ID. */
const signal = {
    slug: 'skills-unisolated-self-review',
    name: 'Unisolated Self-Review',
    summary: 'The implementing agent is the sole reviewer where independent assessment is warranted.',
    source: 'ai',
    category: SignalCategoryCode.TST,
    areas: ['agent-workflows', 'repository'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'The same agent provides the only acceptance review of its own implementation where independence is needed.',
    consequences: '- Implementation assumptions can go unchallenged.',
    detection:
        'Check whether required independent acceptance review is performed by another reviewer.\n\n**Review procedure:** Identify the independent-acceptance requirement in PR policy, safety review rules or the explicit task. Trace who authored the change and who performed its only substantive review, examining whether a fresh reviewer assessed behavior, tests and assumptions independently. Merely running a self-check is useful but not independent evidence; repeated self-approval where independence is mandated is a finding. Avoid requiring a second reviewer on work whose accepted policy explicitly permits self-review.',
    remediation:
        "Use an independent reviewer when required and separate its first-pass assessment from implementation assumptions.\n\nRoute qualifying changes to a separate reviewer with access to the code, requirements and objective test evidence, without priming it with the author's subjective verdict. Ask the reviewer to record its own findings before comparing prior judgments; reserve self-review for preliminary cleanup and checks.",
    exceptions:
        'Self-review is acceptable for low-risk exploratory work with no independent gate.\n\nLow-risk prototypes, initial drafts and small approved changes may be safely self-reviewed. Automated objective gates can reduce the need for a second human or agent where the policy explicitly allows it.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
