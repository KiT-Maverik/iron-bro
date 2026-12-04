import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/types/TY-018.md. */
const signal = {
    slug: 'stale-type-refinement-across-mutable-aliases',
    name: 'Stale Type Refinement Across Mutable Aliases',
    summary:
        'Code relies on a previous null or shape check after another alias or side-effectful call may invalidate the checked state.',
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
        "An operation guards a mutable property or optional nested object, then relies on the earlier check after another reference or function call may have changed it. TypeScript's control-flow analysis can preserve some property refinements across calls because it cannot model every indirect mutation. Conversely, creating an alias and guarding a **different** reference may fail to narrow the value the code actually uses.\n\nThe actionable failure is a **stale assumption about a mutable value**, not every repeated property read or every compiler narrowing error. For example, after verifying `polygon.bbox`, calling an operation that clears or replaces `polygon.bbox` may invalidate a later dereference even though the previous check appeared sufficient. A local snapshot remains safe only for invariants about the snapshot itself; it does not prove that the parent still points to that same value.",
    consequences:
        '- A branch justified by an earlier null or variant check can encounter `undefined` or incompatible state after indirect mutation.\n- Callers may silently use a stale snapshot instead of a newly computed property, yielding wrong calculations.\n- Compiler success can give false confidence that side-effectful collaborator calls preserve earlier assumptions.',
    detection:
        "1. Identify a consequential check of an optional or discriminated mutable property followed by an alias, method call, callback or other mutation-capable operation and then a use relying on that check.\n2. Trace all writers reachable between the check and use, including modifications through shared references and invoked collaborators. Check whether a local alias is deliberately a snapshot or expected to track the latest property.\n3. Reproduce a reachable state transition that makes the relied-on value absent, replaced or semantically inconsistent. Review behavior with the project's actual TypeScript version; a compiler diagnostic by itself is not a demonstrated runtime defect.\n4. Verify that the value is not protected by an immutable ownership boundary, a proven non-mutating call or revalidation immediately before use. Distinguish from TY-017 (unadvertised mutation of an input) and TY-001 (unsupported explicit assertion): the focus here is the **time gap between a guard and a use**.",
    remediation:
        'Use one consistent alias for the value being checked and read when snapshot semantics are intended. Otherwise, re-read and re-check the mutable property after any call that can change it, or restructure the flow to avoid exposing the state to mutation between validation and use. Document ownership and normalize side effects behind a controlled mutation/transition API. Add a targeted test exercising the relevant mutation between check and consumption.',
    exceptions:
        'Safe immutable data, local values not modified by any reachable call, and intentionally retained snapshots need no repeated checks. TypeScript may correctly report a narrowing limitation even where runtime invariants are guaranteed; address that with clearer guards or local bindings, not automatic findings. Avoid speculative warnings without a plausible writer and consequential consumer.',
    supportingPublications: ['effective-typescript-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['effective-typescript-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
