import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/types/TY-012.md; original historical ID TY-012. */
const signal = {
    slug: 'heterogeneous-entity-contracts',
    name: 'Heterogeneous Entity Contracts',
    summary:
        'One object type mixes incompatible entity fields, makes variant-specific fields optional, or defines correlated variants through independent property unions.',
    source: 'human',
    category: SignalCategoryCode.ARC,
    areas: ['types'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A universal content configuration mixes text, image and video fields and makes all of them optional. A variant of the same problem declares correlated fields using independent unions, such as `layout: FillLayout | LineLayout` alongside `paint: FillPaint | LinePaint`, permitting a fill layout with incompatible line paint.',
    consequences:
        '- Invalid combinations pass initial checks and consumers must guess which properties exist.\n- Independent unions can admit mismatched variant-specific field combinations that renderers or serializers cannot handle.',
    detection:
        "Find the real variant relationship, then check whether the type/schema accepts an invalid combination of variant-specific required fields. In addition to missing image/video fields, try mismatched union members such as a line paint paired with a fill layout. Compare an interface of independent union-valued properties with a union of complete, correlated interfaces; confirm the improvement enforces a genuine domain invariant. Distinguish TY-006's general invalid-state signal and raise only one finding for the same root cause.",
    remediation:
        'Use entity-specific schemas or discriminated unions with mandatory, correlated variant fields. Validate variant relationships where untrusted runtime data enters. Preserve legitimate mixed combinations.',
    exceptions:
        'A deliberate extensible schema can be valid when additional constraints enforce correctness. Independent unions are correct where all combinations are intentionally supported; partial input/patch formats may legitimately defer validation.',
    supportingPublications: ['effective-typescript-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['effective-typescript-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
