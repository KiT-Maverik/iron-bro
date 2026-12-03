import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/tooling/TL-003.md; annotation provenance in adjacent notes. */
const signal = {
    slug: 'tooling-duplicating-existing-validation',
    name: 'Duplicating Existing Validation',
    summary: 'A new validation layer repeats checks already guaranteed at the appropriate existing boundary.',
    source: 'human',
    category: 'EFC',
    areas: ['tooling'],
    problem:
        'An agent duplicates runtime validation of the same already-validated data at another lifecycle stage without identifying a distinct trust boundary or invariant. Maintaining two independently evolving checks can create contradictory failures and unnecessary CI cost, even when the canonical materialization/input boundary already guarantees the contract.',
    consequences: '- Independent checks drift and can disagree about valid input.',
    detection:
        'Trace the same logical input across authoring, compiler, materialization, runtime and service trust boundaries. List each validation rule, when it runs, what error it emits and which independent trust or invariant it protects. Confirm that the extra check duplicates an authoritative rule on already-trusted input, adds no new guarantee, and creates divergent maintenance or failure cost. Static type checking does not validate arbitrary runtime data; separate Zod validation at a real input boundary is not automatically redundant.',
    remediation:
        'Keep TypeScript as authoring feedback and enforce runtime schema validation at the designated untrusted materialization/input boundary. Reuse the parsed result downstream instead of repeating a second independent schema over unchanged trusted values. Retain genuinely different security, persistence or external-input guards, and test which stage rejects invalid data without masking errors.',
    exceptions:
        'A second validator is appropriate when it protects a genuinely independent trust boundary or a different invariant. TypeScript static checking and Zod runtime validation are different checks, not substitutes for each other.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
