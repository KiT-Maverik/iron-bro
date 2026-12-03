import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/types/TY-017.md. */
const signal = {
    slug: 'unadvertised-mutation-of-caller-owned-inputs',
    name: 'Unadvertised Mutation of Caller-Owned Inputs',
    summary:
        'A function unexpectedly mutates caller-owned arrays or objects while presenting a read-only or non-consuming contract.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['types'],
    architectureStyles: [],
    languages: ['typescript', 'javascript'],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "A function mutates an input object or array that belongs to its caller even though its API or usage implies the input will remain available and unchanged. For example, summing an array by repeatedly calling `pop()` consumes the collection; later callers observe a modified input after a seemingly read-only calculation.\n\nThe smell is **unexpected observable mutation across an ownership boundary**, not the absence of `readonly` syntax. TypeScript's `readonly T[]` and `Readonly<T>` can express and statically help enforce non-mutating contracts, but are shallow and do not freeze objects at runtime.",
    consequences:
        '- Later uses of the input observe missing or changed elements, leading to order-dependent behavior.\n- Shared references create subtle side effects across unrelated callbacks or consumers.\n- Defensive copies proliferate when clients cannot trust whether a computation preserves its arguments.',
    detection:
        "1. Trace array-mutating operations (`pop`, `splice`, `push`, sorting in place) and property writes from function parameters through collaborating functions.\n2. Establish the caller's expectation from the API name, type, documentation and actual reuse. Confirm a reachable, consequential mutation of a caller-owned object rather than only rebinding the local parameter.\n3. Determine whether a `readonly` view, copy, ownership-transfer contract or intentional in-place operation already explains the behavior. Distinguish hidden mutation in an apparently pure _query_ of domain state (RG-RT-018) and **CC-003's ambiguous output parameter** from this _unexpected consumption or modification of a caller-owned input_. Use one finding when they describe the same concrete mutation.\n4. Report evidence: affected input, mutating path, expected ownership and downstream effect. Missing `readonly` alone is insufficient.",
    remediation:
        'When mutation is not part of the API, prefer non-destructive traversal, copy internally before mutation, and annotate non-mutating array/object boundaries with `readonly` where useful. Review nested values because `Readonly<T>` is shallow. When mutation is intentional, make the name, ownership and contract explicit, and test the state change. Add regression tests to verify that supposedly read-only operations preserve caller inputs.',
    exceptions:
        'Explicitly mutating algorithms, in-place sorting, queues, builders and buffers may require mutation for correctness or performance. Framework/library signatures may use writable parameters without mutating. Do not demand deep immutable types across every data structure or claim compile-time `readonly` prevents alias-based runtime writes.',
    supportingPublications: ['effective-typescript-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['effective-typescript-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
