import type { PublishedSignalSeed } from '../../../../types.js';
import { SignalCategoryCode } from '../../../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../../../signal-sets/index.js';

/** Reviewed source: signals/refactoring-guru/design-patterns/creational/inconsistent-related-product-families.md; historical RG-DP-002 remains provenance only. */
const signal = {
    slug: 'refactoring-guru-inconsistent-related-product-families',
    name: 'Inconsistent Related-Product Families',
    summary:
        'Components that must belong to one compatible product family are constructed independently and can be combined in invalid configurations.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['cross-cutting'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'An application selects related implementations independently despite a requirement that they match. For example, a renderer obtains widgets from one theme and layout primitives from another, producing combinations neither implementation supports. Multiple constructors are not inherently problematic: the problem exists only if the domain requires family-wide compatibility.',
    consequences:
        'Invalid combinations escape construction-time validation, failures occur far from assembly, and each newly supported family requires updating several scattered selections. Test matrices grow without a clear declaration of valid combinations.',
    detection:
        'Identify related objects that share a version, protocol, platform, database dialect or theme. Trace how each is created across call sites and find concrete incompatible combinations that the current code can instantiate. Check documented compatibility rules or integration tests, including whether versions can be mixed through fallback paths or plugin registration. Demonstrate a rejected combination or invariant violation; similar names or independently selected constructors alone are insufficient. Distinguish this from `RG-CS-011` (parallel inheritance trees) and `TY-006` (invalid states representable), and report the most specific root cause once.',
    remediation:
        'Centralize creation under a coherent factory, module registration or typed configuration that selects one compatible family at a time. An **Abstract Factory** is appropriate when clients genuinely need to switch among multiple related families; a simple factory function or validated configuration may be enough for one family. Enforce compatibility at construction boundaries and test both supported family selections and intentionally incompatible combinations, including upgrades and missing-family fallbacks.',
    exceptions:
        'Some products are independently interoperable by design; forcing a family factory would introduce artificial coupling. Plugin systems may intentionally mix versions with validated adapters. Do not add an abstract factory hierarchy for hypothetical future families.',
    supportingPublications: ['refactoring-guru-design-patterns-abstract-factory'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
