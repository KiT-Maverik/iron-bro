import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/testing/TE-036.md; source ID TE-036. */
const signal = {
    slug: 'inadequate-object-equality-as-a-test-oracle',
    name: 'Inadequate Object Equality as a Test Oracle',
    summary:
        'A test relies on whole-object equality that ignores properties essential to the behavior it claims to verify.',
    source: 'ai',
    category: SignalCategoryCode.TST,
    areas: ['tests'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A test compares an expected and actual object through `equals`, `==`, a serializer or a custom matcher, assuming that equality means the two objects satisfy the tested contract. In reality, the equality implementation may compare only identity or a subset of fields while omitting status, amount, relationships, error state or other properties relevant to the claimed behavior. A passing assertion then provides weaker protection than its test name and setup suggest.',
    consequences:
        "- Material regressions can pass because differences are outside the implemented equality contract.\n- Changes to an entity's equality implementation can silently weaken or destabilize unrelated tests.\n- Broad object comparisons obscure which properties are essential to the intended behavior.",
    detection:
        'Identify the contract claimed by each object comparison and inspect the actual equality semantics: identity, overridden `equals`, serializer exclusions, ignored fields and custom matchers. Check whether changing each contract-significant field would fail the test and whether irrelevant representation changes should remain acceptable. A targeted mutation can reveal a false pass.\n\nThis signal concerns under-comparison. Oversensitive formatting assertions may fit TE-011; production equality changed only for tests fits TE-040. Report both only with independent evidence. Identity comparison is legitimate when identity is the contract.',
    remediation:
        'Assert the smallest complete set of relevant properties or use a dedicated scenario comparator that captures them. Verify that a meaningful difference fails and an incidental difference does not. Preserve domain equality semantics and avoid changing production-wide equality to satisfy one test. Use whole-object equality when its verified semantics genuinely match the contract.',
    exceptions:
        "An object's verified value-equality definition can be exactly the intended contract. Identity-only comparisons are correct when identity is what the scenario protects, and deliberately ignored volatile fields may be appropriate for stable tests.",
    supportingPublications: ['xunit-test-patterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['xunit-test-patterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
