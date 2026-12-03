import type { PublishedSignalSeed } from '../../../../types.js';
import { SignalCategoryCode } from '../../../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../../../signal-sets/index.js';

/** Reviewed source: signals/refactoring-guru/refactoring-techniques/organizing-data/positional-data-hides-domain-fields.md; historical RG-RT-008 remains provenance only. */
const signal = {
    slug: 'refactoring-guru-positional-data-hides-domain-fields',
    name: 'Positional Data Hides Domain Fields',
    summary: 'An ordered array or tuple carries domain records whose positions are easy to confuse.',
    source: 'ai',
    category: SignalCategoryCode.MNT,
    areas: ['cross-cutting'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A tuple or array is used as a domain record whose slots represent different concepts—such as `[customerId, currency, amount]`—and callers must remember numeric positions. The risk comes from an **implicit schema** shared across call sites, not from arrays as a data structure.',
    consequences:
        'A field added or reordered at one boundary can be interpreted as a different field by another consumer, even when both values share a compatible primitive type. Required validation, units and meaning are also harder to discover.',
    detection:
        'Search for repeated numeric indexes, destructuring with inconsistent names, tuples passed between modules or serializers that treat each slot as a separate domain field. Confirm that changing an element order or introducing a new field could silently alter meaning in more than one consumer. Compare whether named tuples, typed records or a documented wire schema already provide an enforceable contract.',
    remediation:
        'Apply **Replace Array with Object** to represent domain fields by name; update producers, consumers, validation and tests together. Preserve ordering and compatibility at binary/wire boundaries through an explicit mapping layer, rather than silently altering the on-the-wire representation. Verify defaults, optional fields and old serialized payloads.',
    exceptions:
        'Fixed-dimensional vectors, matrix rows, binary protocols and short tuples with distinct static types may already have safe positional contracts. A new object is not useful when the positional meaning is standard, stable and well enforced.',
    supportingPublications: ['refactoring-guru-replace-array-with-object', 'a-philosophy-of-software-design'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
