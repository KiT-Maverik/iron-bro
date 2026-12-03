import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/types/TY-005.md; original historical ID TY-005. */
const signal = {
    slug: 'unnecessary-explicit-typing',
    name: 'Unnecessary Explicit Typing',
    summary: 'Manually written annotations duplicate types that the compiler can infer reliably.',
    source: 'ai',
    category: SignalCategoryCode.MNT,
    areas: ['types'],
    architectureStyles: [],
    languages: ['typescript'],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Type annotations restate values and return shapes that TypeScript can already infer precisely. Repeated local annotations can become stale if a property or function return shape evolves, creating extra maintenance without supplying a separate contract.',
    consequences:
        '- Code becomes more verbose without increasing type safety.\n- A refactor may require synchronized edits to redundant local declarations and hide the important boundary contracts among incidental annotations.',
    detection:
        'Review type annotations on local variables, initialized constants and simple intermediate return values. Compare the inferred type with the written one after a hypothetical removal and check where compiler diagnostics would appear. Flag only redundant annotations with a material maintenance/readability cost; type annotations on object literals can intentionally trigger excess-property checks and localize errors, while public return signatures can stabilize APIs.',
    remediation:
        'Rely on inference for clearly initialized local values when it remains correct and comprehensible. Retain intentional public API contracts, contextual function types, explicit object-literal validation and annotations needed to prevent undesirable widening; `satisfies` can preserve inference while checking constraints where suitable.',
    exceptions:
        'Explicit annotations can document API contracts, prevent unwanted widening or locate errors at the construction boundary. Style consistency alone is not proof of a code defect; do not ban annotations based on count.',
    supportingPublications: ['effective-typescript-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['effective-typescript-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
