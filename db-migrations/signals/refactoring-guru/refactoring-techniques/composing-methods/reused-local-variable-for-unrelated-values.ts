import type { PublishedSignalSeed } from '../../../../types.js';
import { SignalCategoryCode } from '../../../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../../../signal-sets/index.js';

/** Reviewed source: signals/refactoring-guru/refactoring-techniques/composing-methods/reused-local-variable-for-unrelated-values.md; historical RG-RT-003 remains provenance only. */
const signal = {
    slug: 'refactoring-guru-local-variable-reused-for-unrelated-values',
    name: 'Local Variable Reused for Unrelated Values',
    summary: 'One local variable changes semantic meaning during a routine.',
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
        'One mutable local binding is assigned values belonging to **different semantic roles**, such as a parsed request followed by a persistence result. The variable name stays the same even though later statements need to interpret it differently.',
    consequences:
        "A later edit can read the wrong phase's value or make assumptions from its original type or meaning. Branch-specific assignments can make debugging and review harder than using distinct local names.",
    detection:
        'Trace a mutable local through assignments and reads, recording what it represents at each point. Flag a binding if it holds conceptually unrelated values—for example, `result` first stores a parsed request and later a database response—and a later use depends on remembering which role it currently has. Check scopes and branches: reusing a loop accumulator for the same quantity is not this issue, even if its numeric value changes.',
    remediation:
        'Create independently named bindings such as `parsedRequest` and `savedRecord`, and rewrite references based on the intended role; use narrower scopes where possible. Verify assignment timing, conditions, side effects and any captures by closures before removing the old variable. This refactoring is about preserving meaning, not forcing immutable syntax everywhere.',
    exceptions:
        'Loop indices, running totals, state-machine variables and intentionally updated values retain the same semantic role across writes. Do not split a variable merely because it is reassigned.',
    supportingPublications: [
        'refactoring-guru-split-temporary-variable',
        'github-danvk-effective-typescript-blob-main-samples-ch-inference-one-var-one-type-md',
        'code-complete-2e',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['code-complete-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
