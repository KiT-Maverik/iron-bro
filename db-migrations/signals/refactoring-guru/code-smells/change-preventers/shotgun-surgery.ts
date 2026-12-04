import type { PublishedSignalSeed } from '../../../../types.js';
import { SignalCategoryCode } from '../../../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../../../signal-sets/index.js';

/** Reviewed source: signals/refactoring-guru/code-smells/change-preventers/shotgun-surgery.md. Historical RG-CS-012 is not a database key. */
const signal = {
    slug: 'refactoring-guru-shotgun-surgery',
    name: 'Shotgun Surgery',
    summary: 'One policy change requires coordinated small edits in many otherwise independent classes or modules.',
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
        'A single responsibility or business rule is scattered across owners, sometimes after overly aggressive splitting of a once-cohesive class. A discount-rule change that requires hand-editing validation, calculations and responses across many modules is more indicative than one deployment that legitimately updates several independent interfaces. This is the inverse of **Divergent Change**.',
    consequences:
        'A required edit can be overlooked, causing inconsistent decisions across execution paths. Regression tests and reviews become diffuse, and a small policy change demands understanding many unrelated modules.',
    detection:
        'Select one concrete rule or representative change and follow its implementation through callers, branches and commits. Confirm that multiple edits encode the *same fact or policy* rather than independent integration obligations. Check whether a canonical owner or generated source already exists. If the real defect is several manual copies of one contract, also consider **AR-015**, but report the root cause once.\n\n**Service-spanning change check (Chapter 27):** trace a real feature such as adding kitten delivery across existing stages—supplier search, eligibility, selection, dispatch and UI. If each service must implement the **same new business variation** or interpret a shared changed field, identify where the change policy lacks a coherent owner. Distinguish necessary, independently meaningful integration changes from one scattered rule; deploying multiple services is not itself shotgun surgery.',
    remediation:
        'Move related behavior via **Move Method** and shared state via **Move Field** to the most appropriate owner, or extract a new focused owner when none exists. If former classes become empty delegates, **Inline Class** may remove them. A canonical contract plus generated derivatives may be better for repeated representations. Establish representative before/after behavior and test all affected call paths.\n\nWhere an actual business variation repeatedly cuts across service functions, consider a cohesive extension component, explicit strategy/contract, or canonical decision owner that can be integrated by the affected services. Do not collapse all services into one deployment merely to avoid a coordinated feature launch.',
    exceptions:
        'Security reviews, public API migrations and independent deployment boundaries can legitimately require coordinated changes. Centralizing every edit may create unwanted coupling or a single oversized module.\n\n**Clean Architecture source note (Chapter 27):** Robert C. Martin, *Clean Architecture*, Chapter 27 (supplied PDF pp. 187–191; Figures 27.1–27.4), uses Taxi/Kittens to illustrate how a cross-cutting feature forces changes across functionally divided services. The source proposes extension components within services; that is evidence for RG-CS-012 **only when the same decision is scattered**, not when independent steps legitimately change together for a feature.',
    supportingPublications: [
        'code-complete-2e',
        'refactoring-guru-smells-shotgun-surgery',
        'clean-architecture',
        'a-philosophy-of-software-design',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-architecture', 'code-complete-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
