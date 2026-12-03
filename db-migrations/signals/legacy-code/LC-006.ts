import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/legacy-code/LC-006.md; PostgreSQL owns identity. */
const signal = {
    slug: 'legacy-code-uncontrolled-mutable-aliases-cross-ownership-boundaries',
    name: 'Uncontrolled Mutable Aliases Cross Ownership Boundaries',
    summary:
        'A component retains or exposes mutable objects that another owner can change, allowing externally initiated state changes to alter its behavior without an explicit contract.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "A component retains a caller-owned mutable collection or object, or hands out a mutable internal reference, while other code can modify that same object after the component has established its state assumptions. A later read then yields different values without any visible operation on the component itself. This is an **ownership and effect-propagation problem**, not a ban on references, collections, mutation or sharing.\n\nChapter 11 illustrates how a class that retains a declarations list can, in principle, observe later changes through that alias. **The author then traces the real lifecycle and finds that the example's list and elements are not modified after construction.** The diagnostic must similarly establish actual post-handoff mutation paths rather than flagging the alias mechanically.",
    consequences:
        "- Behavior and invariants can change through callers or shared collaborators that are not apparent from the affected component's API.\n- Tests exercising one owner may fail depending on unrelated mutations or concurrency; effect analysis and regression scope become harder.\n- Consumers can accidentally bypass validation, cache invalidation or state transition rules normally enforced by the owner.",
    detection:
        "Trace a mutable value's construction, parameter passing, storage, return values and all reachable writes. Determine who is expected to own it and whether it is intentionally immutable, copied, frozen, protected by a read-only abstraction or explicitly shared by contract. Confirm **both** that another actor can mutate the same underlying object after the ownership boundary and that this mutation can produce an unsupported or surprising observable effect. Check nested elements and shallow-copy behavior; do not assume a read-only interface freezes the underlying object. Where practical, demonstrate the effect with a focused test: construct the component, mutate the external alias, and observe an affected contract or invariant.\n\nDistinguish from **TE-020**, which concerns cross-test isolation; **CC-048** in the in-progress Clean Code PR, which concerns process-wide writable providers; and **LC-001**, which concerns a consequential effect that cannot be observed through an appropriate test boundary. Prefer one primary signal for one root cause. RG-RT-019 in open PR #30 concerns a value intended to remain invariant after initialization; LC-006 specifically requires a mutable alias crossing an ownership boundary and a consequential external mutation path. When the same field illustrates both, report the more precise supported mechanism rather than both.",
    remediation:
        'Clarify value ownership at the boundary. Where ownership transfers, make a defensive copy with the appropriate depth, construct an immutable snapshot, or transfer a value type. Where sharing is intentional, make the shared lifecycle and mutation operations explicit; guard required invariants or expose controlled operations rather than an uncontrolled mutable reference. Update relevant tests to cover post-construction mutation and ensure production performance and identity semantics are preserved.',
    exceptions:
        'A builder followed by a clearly frozen lifecycle, intentionally shared reactive state, an explicit borrowed-view contract, owned internal mutation, or an immutable/persistent collection is not automatically problematic. Copying can be prohibitively expensive or change required identity semantics. Merely finding a mutable field, non-final reference or constructor parameter does **not** establish this signal.',
    supportingPublications: ['working-effectively-with-legacy-code'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['working-effectively-with-legacy-code'] as const satisfies readonly SignalSetSlug[];
export default signal;
