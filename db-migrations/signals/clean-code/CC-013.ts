import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-013.md; database identity is allocated on import. */
const signal = {
    slug: 'unstated-cross-component-capability-assumption',
    name: 'Unstated Cross-Component Capability Assumption',
    summary:
        'A consumer embeds a collaborator-owned limit or capability instead of expressing and validating that dependency through their contract.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['api', 'dependencies'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "A component relies on an assumption about another component's limits, policy, format, or capability that is neither declared nor obtained through the collaborator's stable contract. For example, a report assembler hardcodes a page size that is actually constrained by a formatter and silently assumes every formatter accepts it. The key fault is **a logical dependency that cannot be checked or negotiated at the relevant boundary**, not the mere presence of a constant.",
    consequences:
        '- Substituting a legitimate collaborator can violate an invisible constraint.\n- Configuration changes in the capability owner can break clients that continue using old assumptions.\n- Unit tests of the consumer may pass while cross-component integration fails.',
    detection:
        'Trace an important decision to the data or capability that justifies it. Establish which component owns that rule, where the consumer obtains the value, and whether alternative implementations can provide a different value. Chapter 16 shows a `getDayOfWeek` algorithm whose correctness depends on the weekday represented by ordinal day zero: moving the method into a shared base class is unsafe until that **representation-origin assumption** becomes an explicit collaborator capability (p. 282). Inspect logical dependencies even when the compiler shows no direct import on the implementation. Confirm that the assumption is not guaranteed by a documented, versioned shared contract, validation, or compile-time type. A mirrored constant can be valid when it is a shared public protocol invariant; a hidden per-call ambient input is better covered by RG-RT-016.',
    remediation:
        'Move ownership of the capability to the right boundary and let the consumer request it through a focused method, property, capability interface, or explicit configuration value. In the source example, the implementation supplies `getDayOfWeekForOrdinalZero`, so the shared algorithm can be generic without silently assuming the concrete epoch. If the assumption is universal, formalize it as a shared contract with validation rather than creating unnecessary runtime queries. Test at least two compatible configurations or collaborators where variation is supported.',
    exceptions:
        'Standards-defined constants, stable compile-time invariants, intentional fixed resource budgets, and deliberately coupled components can use the same known value when ownership and compatibility guarantees are explicit. Avoid adding an abstraction solely to replace a constant used in one cohesive unit.',
    supportingPublications: ['code-complete-2e', 'clean-code-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['code-complete-2e', 'clean-code-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
