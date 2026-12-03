import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-021.md; database identity is allocated on import. */
const signal = {
    slug: 'constants-inherited-solely-for-namespace-access',
    name: 'Constants Inherited Solely for Namespace Access',
    summary:
        'A Java class implements an unrelated constants-only interface to inherit names rather than to satisfy a behavioral contract.',
    source: 'ai',
    category: SignalCategoryCode.MNT,
    areas: ['types'],
    architectureStyles: ['agnostic'],
    languages: ['java'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A Java interface contains only static constants, and a class **implements** it (or another interface **extends** it) primarily so that constant names are visible without qualification. Java classes cannot extend interfaces; the problematic relationship is an unnecessary implemented interface, not a behavioral subtype. The class is not actually substitutable for the interface in a meaningful behavioral sense. The source calls out the hidden transitive dependency this creates: readers must search the inheritance chain to discover where a value originates. This is an **interface-as-namespace misuse**, not a ban on shared constants or all interface fields.',
    consequences:
        '- A class advertises a meaningless type relationship to consumers and reflection-based tooling.\n- Constants and their owners become harder to locate, rename or reorganize.\n- Overlapping inherited names and changes to the superinterface can introduce confusing coupling.',
    detection:
        'Inspect implemented interfaces and inherited constants. Verify whether the interface defines a real contract that callers use or is referenced solely to make constants available unqualified. Trace at least one inherited constant back to its owner and look for other members or usages that justify the subtype relationship. Confirm that an import, explicit qualifier, enum or owning value type would express the actual relationship more clearly. A genuine domain interface with a justified constant is not automatically defective.',
    remediation:
        "Remove the constants-only inheritance relationship if no behavioral contract is needed. Refer to the defining constants using an explicit owner or an appropriate static import, following the project's Java style. Prefer an enum or dedicated value type when a set of constants represents a closed domain concept requiring validation or behavior. Update imports, tests and callers while checking public API compatibility.",
    exceptions:
        'Framework-specified interfaces, generated code and externally mandated type relationships may intentionally carry constants. Avoid disrupting required inheritance merely to satisfy style preferences, and do not replace a simple constants class with a hierarchy or configuration system without a real need.',
    supportingPublications: ['clean-code-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-code-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
