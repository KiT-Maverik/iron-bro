import type { PublishedSignalSeed } from '../../../../types.js';
import { SignalCategoryCode } from '../../../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../../../signal-sets/index.js';

/** Reviewed source: signals/refactoring-guru/design-patterns/behavioral/incomplete-restoration-snapshots.md; historical RG-DP-008 remains provenance only. */
const signal = {
    slug: 'refactoring-guru-incomplete-restoration-snapshots',
    name: 'Incomplete Restoration Snapshots',
    summary:
        'Undo, rollback or restore logic snapshots only part of the state necessary to reconstruct a valid earlier state.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['cross-cutting'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'An undo or state-restoration feature captures partial or aliased mutable state while promising restoration of a prior valid object. For example, an editor saves the selected text but not the selection range and embedded resource references; undo restores a combination that never existed. The problem is snapshot integrity, not the mere lack of Memento classes.',
    consequences:
        'Undo yields corrupted or inconsistent state, violates invariants and may leave resources or external effects out of sync. Repeated restore cycles can drift, while shallow reference copies make supposedly historical snapshots change over time.',
    detection:
        'Enumerate state that determines validity (including nested objects, derived caches, identity, version and external effects). Capture a snapshot, perform representative changes (including nested edits and redo where supported), then restore and compare observable behavior and invariants with the documented snapshot scope. Check whether a reference captured at time T is later mutated in place; identify version conflicts when a stale snapshot may overwrite newer concurrent state. Inspect aliasing and lifecycle of stored references. Establish the intended restoration scope: pure local editor state is different from distributed transactions. Avoid raising this alongside `TY-006` for the same invalid-state root cause.',
    remediation:
        'Make snapshot scope explicit and ensure capture and restore are complementary. Use immutable values or deep/copy-on-write snapshots as necessary, define restoration of derived data and avoid serializing non-restorable resources. A **Memento** encapsulation can protect internals, but a simple immutable snapshot value or well-defined event log can suffice. Add round-trip and multi-step undo/redo tests, including concurrent or asynchronous changes if supported. Do not label an in-memory Memento as database rollback or a distributed compensating transaction: external effects require a separate explicit recovery contract.',
    exceptions:
        'Some systems deliberately offer partial undo, compensating actions or best-effort restore rather than exact historical reconstruction. Network effects and third-party actions may be inherently nonreversible; document this limitation instead of presenting snapshots as atomic rollback.',
    supportingPublications: ['refactoring-guru-design-patterns-memento'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
