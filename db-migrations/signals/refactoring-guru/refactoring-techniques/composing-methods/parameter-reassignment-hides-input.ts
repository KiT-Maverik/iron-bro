import type { PublishedSignalSeed } from '../../../../types.js';
import { SignalCategoryCode } from '../../../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../../../signal-sets/index.js';

/** Reviewed source: signals/refactoring-guru/refactoring-techniques/composing-methods/parameter-reassignment-hides-input.md; historical RG-RT-004 remains provenance only. */
const signal = {
    slug: 'refactoring-guru-parameter-reassignment-hides-original-input',
    name: 'Parameter Reassignment Hides Original Input',
    summary: 'Rebinding a parameter obscures the caller-supplied value and the meaning of subsequent calculations.',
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
        "A function rebinds a parameter name to a derived or normalized value, so the same identifier means both the caller-supplied input and the computed value. For example, `price = price - discount` obscures the original price during later calculations. **Reassigning a parameter variable is distinct from mutating an object passed as an argument**: rebinding does not normally change the caller's variable in pass-by-value languages, while writing to a referenced object can change caller-visible state.",
    consequences:
        'Later statements can accidentally use the normalized rather than original value, and debugging no longer exposes the input under its original name. Mutating a referenced argument introduces a separate caller-visible effect that can violate an API contract; do not assume simple rebinding has that effect.',
    detection:
        'Locate assignments to function parameters and follow all subsequent reads. Confirm that the original and derived values play different semantic roles, or that rebinding makes an actual branch or calculation misleading. Distinguish `parameter = replacement` from `parameter.field = value`, `parameter.push(...)`, and language-specific `ref`/`inout` semantics. A simple accumulator parameter intentionally used as mutable local state may not warrant a finding.',
    remediation:
        'Use a new, meaningfully named local for derived state (for example, `discountedPrice`) and keep the incoming parameter available under its original name. Update dependent reads and test branches that use original vs transformed values. If the actual problem is mutation of a caller-owned object, make ownership explicit, copy before mutation or return an updated value as appropriate; do not present local rebinding as a caller-side mutation.',
    exceptions:
        'Explicit in-place APIs, reference/inout parameters and documented stateful operations may intentionally update an argument. Even with pass-by-value rebinding, a short routine with no semantic ambiguity may be clearer without another binding.',
    supportingPublications: ['code-complete-2e', 'refactoring-guru-remove-assignments-to-parameters'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['code-complete-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
