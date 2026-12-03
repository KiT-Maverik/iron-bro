import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/antipatterns-1998/APB-003.md; source document remains immutable. */
const signal = {
    slug: 'entrenched-technology-choice-contradicts-verified-requirements',
    name: 'Entrenched Technology Choice Contradicts Verified Requirements',
    summary:
        "An adopted framework, platform or tool is used across a problem class despite concrete incompatibility with the system's documented constraints or operating needs.",
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['infrastructure', 'backend'],
    architectureStyles: [],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "A project makes a familiar framework, database, platform or tool the default answer to substantially different requirements despite evidence that its inherent characteristics conflict with at least one material requirement. The issue is demonstrable **tool-to-problem mismatch**, not a team's preference, uniform stack policy or failure to evaluate every possible alternative.",
    consequences:
        '- Business rules, deployment constraints or integration contracts are bent around technology limitations, sometimes introducing brittle adapters and avoidable workarounds.\n- Performance, portability, scalability, lifecycle costs or operational complexity can become materially worse than the project budget permits.\n- New components replicate the same unsuitable choice, making future migration progressively harder.',
    detection:
        "1. Identify the concrete adopted technology and a **repository-visible constraint**: deployment target, resource budget, required protocol, availability property, compatibility contract, domain data model or documented workload.\n2. Follow configuration, dependencies and implementations to show where the technology's constraints force a workaround or fail to satisfy that need. Corroborate resource/performance claims with relevant measurements where available.\n3. Determine whether the project deliberately accepted the trade-off, whether platform-wide standardization has material benefits, and whether the supposed alternative actually addresses the constraint at proportionate cost.\n4. Report the demonstrable mismatch; **do not infer developer motivation or competence from tool selection** or use this signal just because many features share one technology.",
    remediation:
        'Clarify the violated requirement and its importance. Evaluate fit-for-purpose alternatives against migration cost and real constraints, starting with a narrow proof-of-concept or adapter boundary where appropriate. Migrate only affected responsibilities if a selective replacement suffices; preserve legitimate platform standards when they reduce operational burden. Document accepted limitations and a reassessment trigger if the current choice is rational for now.',
    exceptions:
        'A strategic platform standard, existing operational expertise, available support or total-cost advantage may outweigh localized technical disadvantages. A one-off mismatch attributable to excessive resource overhead may be more precisely reported as AR-023; unnecessary introduction of a redundant library may be DE-001. A familiar technology is not defective solely because another approach is fashionable, nor because the 1998 book favors a different platform.',
    supportingPublications: ['antipatterns-1998'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['antipatterns-1998'] as const satisfies readonly SignalSetSlug[];
export default signal;
