import type { PublishedSignalSeed } from '../../../../types.js';
import { SignalCategoryCode } from '../../../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../../../signal-sets/index.js';

/** Reviewed source: signals/refactoring-guru/refactoring-techniques/composing-methods/unnecessarily-complex-algorithm.md; historical RG-RT-005 remains provenance only. */
const signal = {
    slug: 'refactoring-guru-unnecessarily-complex-algorithm',
    name: 'Unnecessarily Complex Algorithm',
    summary: 'An algorithm is harder to understand or maintain than a demonstrably equivalent alternative.',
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
        'A custom or historically accumulated algorithm solves a defined task through avoidable special cases or machinery, even though a simpler **behaviorally equivalent** implementation is available. The candidate is excessive incidental algorithmic complexity, not unfamiliar syntax or an algorithm that is complex for a legitimate constraint.',
    consequences:
        'Unnecessary state transitions and special cases expand the space of behaviors to verify and make equivalent changes risky. Poorly understood custom code may also omit edge-case handling already provided by a proven alternative, but performance gains must not be assumed.',
    detection:
        "Identify the algorithm's observable contract: inputs, outputs, ordering, errors, edge cases, numerical precision and time/space constraints. Compare it with a specific simpler approach (for example, a maintained library operation replacing a hand-written sort), including adversarial and boundary cases. Establish that the replacement is actually easier to maintain **and** acceptable under measured constraints; a reviewer preference alone is not evidence.",
    remediation:
        'Use **Substitute Algorithm** only after characterizing existing behavior. Add tests or differential checks for duplicates, empty inputs, invalid data, ordering, precision and failure paths; benchmark representative workloads if performance or memory budgets matter. Replace the implementation without changing the public contract, and remove obsolete branches after verification.',
    exceptions:
        'Specialized algorithms may preserve latency, memory, determinism, exact numerical semantics or domain rules absent in a generic alternative. Do not propose a library replacement without checking dependency, licensing, security and compatibility costs.',
    supportingPublications: ['code-complete-2e', 'refactoring-guru-substitute-algorithm'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['code-complete-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
