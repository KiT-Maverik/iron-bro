import type { PublishedSignalSeed } from '../../../../types.js';
import { SignalCategoryCode } from '../../../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../../../signal-sets/index.js';

/** Reviewed source: signals/refactoring-guru/refactoring-techniques/simplifying-conditional-expressions/redundant-control-flags.md; historical RG-RT-012 remains provenance only. */
const signal = {
    slug: 'refactoring-guru-redundant-control-flags',
    name: 'Redundant Control Flags',
    summary: 'A mutable boolean only mirrors the fact that control flow should terminate or transition.',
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
        'A local mutable boolean records that the current loop or routine should stop, then is checked only to perform the corresponding `break`, `continue` or `return`. For example, a `shouldStop` flag is set inside a search loop and immediately tested to exit it. The extra flag mirrors control flow rather than representing domain state.',
    consequences:
        'The extra state makes early-exit behavior harder to trace and can leave branches with an incorrect flag value. Cleanup or later consumers may accidentally depend on a variable that never represented real business state.',
    detection:
        'Trace every write and read of the flag and establish whether its only role is postponing a control transfer. Check whether later statements use the flag to report a result, perform cleanup, select another phase or record actual state. Identify a precise point where direct control flow would preserve required behavior; avoid relying only on variable names.',
    remediation:
        'Apply **Remove Control Flag** by using a direct `break`, `continue`, `return` or a clear guard at the decision point. Preserve cleanup, `finally`/defer behavior, nested-loop scope and any work that formerly ran between setting and testing the flag. Test early-exit and no-match paths.',
    exceptions:
        'Flags carrying meaningful state across iterations, callbacks, asynchronous phases or API boundaries are not redundant. Direct returns can reduce readability or skip required steps when cleanup is not properly structured.',
    supportingPublications: ['code-complete-2e', 'refactoring-guru-remove-control-flag'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['code-complete-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
