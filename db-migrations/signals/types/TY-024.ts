import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/types/TY-024.md. */
const signal = {
    slug: 'critical-type-level-api-contracts-lack-semantic-tests',
    name: 'Critical Type-Level API Contracts Lack Semantic Tests',
    summary:
        'Consequential exported TypeScript generics or declarations have no effective checks of their promised assignability, inference and rejection semantics.',
    source: 'ai',
    category: SignalCategoryCode.TST,
    areas: ['types', 'tests'],
    architectureStyles: [],
    languages: ['typescript'],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'An exported utility type, generic function overload, declaration file or callback contract establishes consequential _compile-time_ behavior, but repository checks exercise only runtime behavior or verify that current declarations compile. There are no meaningful type-level expectations for cases the API promises to accept, reject or infer. For example, a generic `map` declaration may appear to work at runtime while an update silently changes the inferred callback parameter type to `any` or permits an unsupported argument; a runtime assertion on a mapped array does not establish the type inference contract.\n\nThe signal concerns an **important unverified static API guarantee**, not a requirement to test every alias. A bare assignment demonstrating structural assignability may be too weak to establish intended type equality, callback arity, `this` type or a negative expectation.',
    consequences:
        '- Refactoring can silently widen public output to `any`, break inference, or accept forbidden calls without failing the runtime suite.\n- Consumers encounter unexpected casts or downstream type errors after an otherwise passing change.\n- Type definitions and actual supported API semantics drift without a targeted compiler-level regression check.',
    detection:
        "1. Identify a nontrivial public or widely reused TypeScript type contract and its intended guarantees: inferred callback argument/return, valid key restrictions, overload correlation, parameter cardinality or a rejected invalid input.\n2. Review the repo's checked test/build scripts and representative type-check fixtures, including compiler diagnostics, `@ts-expect-error` assertions, type equality/assignability checks and coverage of supported variants.\n3. Demonstrate a realistic semantic mutation to the type declaration (e.g., make the inferred callback parameter `any`, allow an unexpected argument, or lose a discriminant correlation) that passes current verification despite violating the contract. A meaningful untested high-risk invariant may suffice if a mutation run is impractical, but identify the exact declaration and missing check.\n4. Distinguish from CC-023's general runtime/business regression gaps and TE-017's negative runtime path omissions. If an existing compiler-level contract suite already verifies the semantics, do not raise this finding solely because there are no tests adjacent to the type definition.",
    remediation:
        "Use the repository's supported compiler version and a standard type-testing harness (e.g., Vitest's type testing, `expect-type`, or another established tool) for positive and negative compile-time contracts. Test inferred callback parameters and `this` when relevant, return relationships, invalid keys and overloads. Ensure the checks actually run in the required validation workflow and fail on the intended type regression. Distinguish type **equality** from one-way **assignability**; TypeScript permits some assignments between functions with different parameter counts. Keep fixtures focused on important consumer behavior rather than testing TypeScript's own implementation.",
    exceptions:
        'Simple local aliases, inferred intermediate types and stable contracts already covered by an adequate package type-test or compiler suite do not need separate tests. A prototype or project with no published type-level API may reasonably defer a specialized harness. Adding compile-only tests is only justified when there is an independently meaningful and plausible regression risk.',
    supportingPublications: ['effective-typescript-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['effective-typescript-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
