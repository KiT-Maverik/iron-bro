import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed agent-workflow source signals/skills/SK-020.md; no author-set database ID. */
const signal = {
    slug: 'skills-unverified-agent-completion-claims',
    name: 'Unverified Agent Completion Claims',
    summary: 'Agents claim success without executing or confirming required checks.',
    source: 'ai',
    category: SignalCategoryCode.AIE,
    areas: ['agent-workflows', 'tests', 'ci-cd'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    description: 'An agent reports success without executing or observing the relevant validation.',
    problem: 'An agent reports that a feature is complete or verified without executing the relevant checks.',
    consequences: '- A completion claim cannot be distinguished from an unchecked assumption.',
    detection:
        'Compare completion claims with observed test/build outputs and clearly identify checks that were never executed.\n\n**Review procedure:** Select a specific agent completion statement and trace it to the source revision, CI run, test command, schema check, deployment result or reviewer approval it invokes. Confirm that the result exists, executed the expected work rather than being skipped, and applies to the exact artifact/version under review. Test error, timeout and inaccessible-tool responses: does the agent report a successful check without observing an authoritative result? Distinguish a proposal or unverified draft from a falsely verified release; source output or an agent assertion alone is not execution evidence.',
    remediation:
        "Require evidence-backed status and explicit disclosure of unrun checks.\n\nRequire status reports to distinguish implemented, tested, verified externally and blocked, citing relevant command exit codes or CI run identifiers. Propagate tool failure/unknown states without inventing success. Put measurable validation criteria in the workflow and keep independent protected-action gates separate from the agent's narrative.",
    exceptions:
        'A user may request a draft or design that cannot yet be executed.\n\nA design-only request or draft may legitimately conclude without execution when that limitation is explicit. Not every low-risk prose edit needs a full build, but the agent must not imply it ran one.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
