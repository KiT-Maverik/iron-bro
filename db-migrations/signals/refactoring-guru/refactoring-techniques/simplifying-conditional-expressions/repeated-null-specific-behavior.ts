import type { PublishedSignalSeed } from '../../../../types.js';
import { SignalCategoryCode } from '../../../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../../../signal-sets/index.js';

/** Reviewed source: signals/refactoring-guru/refactoring-techniques/simplifying-conditional-expressions/repeated-null-specific-behavior.md; historical RG-RT-014 remains provenance only. */
const signal = {
    slug: 'refactoring-guru-repeated-null-specific-behavior',
    name: 'Repeated Null-Specific Behavior',
    summary: 'Clients repeatedly implement the same missing-value fallback around an optional collaborator.',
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
        'Several consumers implement the same behavior for an absent collaborator—such as a missing notifier triggering identical no-op branches—because the optional role has no shared default contract. The signal is **duplicated stable fallback policy**, not the existence of nullable values.',
    consequences:
        "Fallback behavior can diverge across consumers as the default policy changes, and repetitive checks obscure each caller's actual work. A poorly designed null object can also hide invalid missing-state errors.",
    detection:
        'Find branches checking the same optional role across independent call sites. Compare their results, side effects and business semantics: are they implementing the same safe fallback, or do some treat absence as an error, missing permission or a distinct response? Verify that a proposed neutral collaborator satisfies the expected interface without concealing misuse.',
    remediation:
        'When absence has a well-defined harmless behavior, apply **Introduce Null Object** as a narrowly scoped, documented implementation of that role, or centralize a single fallback operation. Update consumers consistently and test the real and missing cases. Prefer an explicit `Option`/nullable result when downstream logic genuinely needs to know that the value is absent.',
    exceptions:
        'Absence that indicates failed authorization, missing required data or a recoverable error must remain visible. A single local null check or a simple optional value usually does not justify a new class and additional indirection.',
    supportingPublications: ['code-complete-2e', 'refactoring-guru-introduce-null-object'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['code-complete-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
