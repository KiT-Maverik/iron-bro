import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/tooling/TL-011.md; provenance in adjacent notes. */
const signal = {
    slug: 'tooling-unverified-token-optimization-naming-rules',
    name: 'Unverified Token-Optimization Naming Rules',
    summary:
        'An identifier naming policy is imposed on claimed AI token savings without representative tokenizer measurements.',
    source: 'human',
    category: 'EFC',
    areas: ['tooling', 'agent-workflows'],
    description:
        'The candidate concerns **unmeasured claims** that one identifier case or naming style systematically reduces language-model token costs. It does not establish that any naming style is inherently token-inefficient.',
    problem:
        'Changing naming conventions based on unsupported tokenizer assumptions can degrade code consistency and readability without measurable benefit.',
    consequences: '- Code conventions change without demonstrated savings and may reduce readability.',
    detection:
        'Before treating naming as an efficiency defect, compare representative filenames and identifiers, including snake_case and camelCase, using the tokenizers and models actually relevant to the workflow. Evaluate total context impact, readability and ecosystem conventions; do not assume either style is cheaper.',
    remediation:
        'Do not introduce a token-saving naming convention without controlled measurement. Prefer the language/framework idiom unless a measurable benefit justifies a deliberate exception.',
    exceptions:
        'A measured and context-specific improvement may justify a special naming convention in generated data. This is a hypothesis to test, not an already confirmed defect.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
