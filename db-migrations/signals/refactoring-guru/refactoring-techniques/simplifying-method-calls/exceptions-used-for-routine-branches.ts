import type { PublishedSignalSeed } from '../../../../types.js';
import { SignalCategoryCode } from '../../../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../../../signal-sets/index.js';

/** Reviewed source: signals/refactoring-guru/refactoring-techniques/simplifying-method-calls/exceptions-used-for-routine-branches.md; historical RG-RT-022 remains provenance only. */
const signal = {
    slug: 'refactoring-guru-exceptions-used-for-routine-branches',
    name: 'Exceptions Used for Routine Branches',
    summary:
        'A predictable normal condition is implemented by throwing or catching an exception instead of expressing an ordinary branch.',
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
        'A normal, cheaply testable condition such as a missing optional field or an out-of-range index is handled by provoking an exception and catching it to choose the next step. This obscures which outcomes are expected and which indicate defects. The problem is not using exceptions in general; it is using an exceptional mechanism as the ordinary conditional path.',
    consequences:
        'Real failures can be accidentally swallowed alongside expected cases, stack traces and performance profiles become noisy, and debugging obscures the intended decision. Generic catch blocks may hide programming errors.',
    detection:
        "Read the `try` body and catch clauses to determine whether the triggering condition is routine and safely testable beforehand. Check that the catch is narrowly scoped and does not also suppress network, permission or programmer errors. Quantify frequency or show an incident where an unexpected failure was mistaken for normal absence. Account for language idioms: Python's EAFP pattern, for example, is often more reliable than a pre-check.",
    remediation:
        'Apply **Replace Exception with Test** where a stable, local guard can check the condition without changing semantics: check bounds, explicit presence or a state predicate, then take the appropriate branch. Keep genuine exceptional cases as errors, and narrow catch types. In concurrent code, prefer an atomic try-operation or typed outcome rather than a racy precondition check; test both expected absence and unexpected errors.',
    exceptions:
        'Exceptions are appropriate for genuinely exceptional conditions, atomic operations where a pre-check would race, and language APIs that intentionally report missing entries with exceptions. Never replace a necessary error with a silent default merely to remove a catch.',
    supportingPublications: [
        'code-complete-2e',
        'refactoring-guru-replace-exception-with-test',
        'a-philosophy-of-software-design',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['code-complete-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
