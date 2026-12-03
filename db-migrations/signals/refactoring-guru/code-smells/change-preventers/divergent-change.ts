import type { PublishedSignalSeed } from '../../../../types.js';
import { SignalCategoryCode } from '../../../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../../../signal-sets/index.js';

/** Reviewed source: signals/refactoring-guru/code-smells/change-preventers/divergent-change.md. Historical RG-CS-010 is not a database key. */
const signal = {
    slug: 'refactoring-guru-divergent-change',
    name: 'Divergent Change',
    summary:
        'One class changes for several unrelated reasons, each requiring edits to a different part of its implementation.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['cross-cutting'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A class combines behavior driven by different policy changes: product search, display and ordering may all be implemented within one product manager even though their business evolution is independent. Copy-paste or convenience-led growth can collect unrelated modification axes in the same owner. Refactoring.Guru contrasts this with **Shotgun Surgery**: many kinds of change affect *one* class, rather than one kind of change affecting many classes.',
    consequences:
        'A localized requirement forces maintainers to understand unrelated methods and makes regression scope hard to isolate. The owner becomes a bottleneck for independent changes, and shared behavior may be duplicated inappropriately.',
    detection:
        'Map recent change requests to methods and fields. Confirm at least two different reasons to modify one class and examine whether affected method groups share genuine invariants. Do not diagnose from a single broad feature commit or the mere presence of different methods. Distinguish a coherent orchestrator coordinating collaborators from an object implementing all their policies.\n\n**Actor-scoped change check (Chapter 7):** identify whether one class answers to independently changing payroll, HR-reporting and persistence actors, as in the `Employee.calculatePay`, `reportHours` and `save` example. Confirm real separate change drivers and risky coordinated edits or accidental behavior sharing; a class with several methods is not divergent change solely because it serves multiple callers.',
    remediation:
        "Use **Extract Class** to assign each independent change driver a clear owner while preserving coordination at the boundary. When behavior truly belongs to a reusable class hierarchy, consider **Extract Superclass** or **Extract Subclass**, but avoid inheritance without substitutability. Regression-test each policy and its interaction points. Keep distinct from AR-005 when the exact same mixed responsibility is observed; raise one finding.\n\nWhere different actors' policies are genuinely independent, split those rule owners and share only cohesive immutable data or valid invariant interfaces; a thin facade can preserve client convenience without remerging the policies. Preserve genuinely shared domain obligations rather than mechanically moving one method into each class.",
    exceptions:
        'A cohesive domain aggregate or transaction coordinator may need to change in response to several related requirements. Splitting it into micro-classes can obscure invariants or replace a readable class with navigation overhead.\n\n**Clean Architecture source note (Chapter 7):** Robert C. Martin, *Clean Architecture*, Chapter 7 (supplied PDF pp. 64–69), describes a single Employee class serving CFO payroll, COO HR reporting and CTO persistence actors. A payroll-only change to a shared `regularHours` helper inadvertently alters HR reporting; independent modifications to the same class can also produce merge risk. This directly supports existing **RG-CS-010** where one owner changes for several distinct actor-driven reasons; it does not require one-method classes.',
    supportingPublications: ['code-complete-2e', 'refactoring-guru-smells-divergent-change', 'clean-architecture'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-architecture', 'code-complete-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
