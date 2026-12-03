import type { PublishedSignalSeed } from '../../../../types.js';
import { SignalCategoryCode } from '../../../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../../../signal-sets/index.js';

/** Reviewed source: signals/refactoring-guru/code-smells/bloaters/data-clumps.md. Historical RG-CS-005 is not a database key. */
const signal = {
    slug: 'refactoring-guru-data-clumps',
    name: 'Data Clumps',
    summary: 'A cohesive group of fields or parameters repeatedly appears together without an explicit shared concept.',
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
        'Related values such as a date range, address or database connection coordinates recur in class fields and method signatures because their common meaning was never modeled. Copied signatures and incremental changes leave several sites coordinating the same group.',
    consequences:
        'Adding a shared attribute (such as timezone for a date interval) requires synchronized edits; clients can combine mismatched fields, and logic for the group is duplicated or difficult to locate.',
    detection:
        "Compare multiple declarations and calls for a repeated **semantic** group, not merely matching field names. Use Refactoring.Guru's cohesion probe: conceptually remove one member and ask whether the remaining values still represent the same concept; if not, they likely belong together. Check whether operations or validation travel with the group. Distinct start/end pairs for unrelated purposes are not necessarily a clump. Unlike **Long Parameter List** (RG-CS-004), this smell requires a recurring *cohesive group*; an awkward signature alone is not evidence of a data clump.",
    remediation:
        'Use **Extract Class** when the repeated group lives among class fields; **Introduce Parameter Object** when it appears in parameters; **Preserve Whole Object** when the owning object is already the right dependency. Consider moving operations on the data to the extracted object. Prefer a small value object over a new architecture layer, and test validation, equality and serialization. Beware that passing an entire owner may introduce coupling.\n\nA **parameter object** should own a meaningful repeated value group and its validation, not just serve as a bag of unrelated options. **Preserve Whole Object** instead when needed values already come from one appropriate owner; avoid importing an entire service or large mutable aggregate if doing so widens coupling.',
    exceptions:
        'Keep similar-looking but independently evolving fields separate. An explicit small parameter list may be clearer than passing a large object just to save a few arguments.',
    supportingPublications: [
        'code-complete-2e',
        'refactoring-guru-smells-data-clumps',
        'refactoring-guru-introduce-parameter-object',
        'refactoring-guru-preserve-whole-object',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['code-complete-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
