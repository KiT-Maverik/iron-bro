import type { PublishedSignalSeed } from '../../../../types.js';
import { SignalCategoryCode } from '../../../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../../../signal-sets/index.js';

/** Reviewed source: signals/refactoring-guru/design-patterns/creational/unsafe-prototype-copy-semantics.md; historical RG-DP-003 remains provenance only. */
const signal = {
    slug: 'refactoring-guru-unsafe-prototype-copy-semantics',
    name: 'Unsafe Prototype Copy Semantics',
    summary:
        'Cloning an object unintentionally shares mutable internals, duplicates identity or loses invariants and resource ownership.',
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
        'A clone or copy constructor presents a new independent object while preserving references to mutable children, identifiers, subscriptions, file handles or other state that must not be shared. The copy can also omit hidden invariants and cause corruption. This is a mismatch between advertised clone semantics and actual ownership, not a categorical requirement for deep copies.',
    consequences:
        'Mutating one copy unexpectedly changes another; duplicate IDs violate uniqueness; callbacks remain bound to the original instance; resources are double-closed or leaked. Bugs emerge only when copies diverge, making tests and logs deceptive.',
    detection:
        'Find clone, `copy`, spread-based duplication, serialization round trips and prototype-based copy paths. Inventory object fields by immutability, identity, ownership and lifecycle; inspect the intended relationship between original and copy. Construct an original and copies, mutate nested members, compare identity-sensitive references and dispose one copy; check whether the remaining instances behave independently where promised. Include cycles, parent back-references and derived indexes only when these exist in the actual model. Static aliasing without a contract violation is insufficient evidence.',
    remediation:
        'Define explicit copy semantics: shallow copy with shared immutable members, deep copy for independently mutable aggregates, or controlled structural sharing with copy-on-write. Regenerate identities only when the copy represents a new entity; preserve identity for a value snapshot or version of the same entity when required. Never duplicate live resource ownership blindly, and explicitly rebind or exclude listeners and handles when they are instance-specific. Prefer typed constructors or serialization adapters for state that cannot be cloned safely. Test nested mutations, identity uniqueness and resource disposal.',
    exceptions:
        'Immutable values and persistent data structures often intentionally share internals. Clone methods can document view/shallow semantics. Avoid expensive deep cloning of entire graphs when a safe shared representation is an explicit design choice.',
    supportingPublications: ['refactoring-guru-design-patterns-prototype'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
