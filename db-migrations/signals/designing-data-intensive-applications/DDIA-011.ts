import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source signals/designing-data-intensive-applications/DDIA-011.md; early-release provenance in adjacent notes. */
const signal = {
    slug: 'ddia-json-integer-contract-loses-precision-across-language-boundaries',
    name: 'JSON Integer Contract Loses Precision Across Language Boundaries',
    summary:
        "An API, message or persisted JSON value carries integer identifiers or counts beyond a consumer's exact numeric range without a lossless representation contract.",
    source: 'ai',
    category: 'CRS',
    areas: ['api', 'database', 'types'],
    problem:
        "A producer encodes large integers as ordinary JSON numbers while at least one required consumer decodes them using a numeric type that cannot represent the entire domain exactly (for example, JavaScript's binary64 `Number` beyond its safe-integer range). Values may silently round during parse, serialization or comparison even when the transmitted JSON is syntactically valid. This is a **wire/storage representation** problem, not a universal rule against JSON or floating-point arithmetic.",
    consequences:
        '- Distinct entity identifiers, sequence positions or event offsets may collapse to the same numeric value, causing incorrect lookup, deduplication or ordering.\n- A read-serialize-write round trip can persist a changed integer that the caller never intended to modify.',
    detection:
        '- Inspect public schemas, message definitions, database JSON columns, serializer options and consumer-language numeric types. Locate integer fields whose allowed range includes values beyond what each consumer can represent exactly.\n- Trace a value through encode, parse, business logic and re-encode; exercise boundary values around `2^53 - 1` and larger accepted integers with a round-trip assertion.\n- Check whether generated clients, API gateways, ORM JSON mapping or runtime validators enforce a **safe** range or provide lossless decimal, `BigInt` or string representation. A SQL `BIGINT` by itself does not establish JSON safety.',
    remediation:
        '- Specify numeric range and encoding per field; use a documented decimal/string representation or a lossless integer codec end-to-end when the full range is required.\n- Update generated contracts and validators consistently, and add cross-language boundary/round-trip tests before changing the public representation.',
    exceptions:
        "- Bounded counters or IDs that provably remain within every consumer's exact range are safe as JSON numbers.\n- A transport/parser with a verified lossless-integer representation, or a different binary encoding with compatible reader types, may not have this problem.",
    supportingPublications: ['designing-data-intensive-applications'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['designing-data-intensive-applications'] as const satisfies readonly SignalSetSlug[];
export default signal;
