import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/types/TY-025.md. */
const signal = {
    slug: 'closed-variant-dispatch-lacks-exhaustiveness-enforcement',
    name: 'Closed Variant Dispatch Lacks Exhaustiveness Enforcement',
    summary:
        'A closed discriminated union can gain a variant without making all required handlers fail validation or handle the new case.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['types'],
    architectureStyles: [],
    languages: ['typescript'],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'An operation is required to cover **every member of a closed set of variants**, but its `switch` or conditional chain does not prove exhaustive handling. Adding a variant to the TypeScript discriminated union may leave a dispatcher silently doing nothing, returning `undefined`, or routing into an inappropriate default even though the public contract promises meaningful handling for all variants. A TypeScript function returning `void` can compile after the addition because falling through is allowed; a broad fallback can also hide the missing case.\n\nThe problem is missing **evolution-time detection for a real complete-coverage invariant**, not a preference for `switch` versus polymorphism. RG-CS switch-statements focuses on tangled/distributed variation logic; this signal focuses on whether a newly supported variant is reliably handled at a particular required dispatch site.',
    consequences:
        '- Newly introduced variants can be dropped, misrendered, or processed with a semantically wrong fallback.\n- A change to the union can pass type checking and runtime tests covering only older variants.\n- Independent switch sites drift as the supported finite set evolves.',
    detection:
        '1. Find a discriminant, enum or finite literal union and a consumer expected to handle all current and future members of that **closed** set.\n2. Check all branches including the default, return type and surrounding control flow. See whether adding a supported new variant forces a compiler error, a generated completeness check, or another mandatory validation gate.\n3. Construct or reason through one plausible new variant and show that it can reach an unhandled or wrong path without the required check failing. Inspect how callers interpret falling through, `undefined`, or a fallback result.\n4. Verify the absence of equivalent safeguards such as exhaustive pattern matching, a complete typed handler map, independent schema-driven dispatch validation or a required return type that reliably rejects the uncovered branch. Do not flag a deliberately open union or a documented safe unknown-case fallback.',
    remediation:
        'For closed discriminants, add an explicit exhaustiveness proof, e.g. pass the default case value to a function expecting `never`, assign the remaining value to `never`, or use `satisfies never` where the compiler supports it. A complete mapped handler table or tested exhaustive pattern matching may work better for reusable dispatch. Ensure variants are defined from one authoritative source and run the type check when unions change. Add regression coverage for behavior of new variants, especially if runtime input needs its own validation.',
    exceptions:
        'Open plugin protocols, forward-compatible wire messages and future/unknown enum values often require a safe default rather than a compile-time closed set. Some dispatchers intentionally handle only a subset of a union, and a noop/fallback may be the stated behavior. A return type that already enforces coverage or another verified exhaustive mechanism is sufficient; do not demand `never` syntax at every switch.',
    supportingPublications: ['effective-typescript-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['effective-typescript-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
