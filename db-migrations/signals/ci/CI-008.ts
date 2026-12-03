import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Agent 06 editorial seed from signals/ci/CI-008.md. */
const signal = {
    slug: 'custom-infrastructure-reinvention',
    name: 'Custom Infrastructure Reinvention',
    summary:
        'Handwritten dependency graphs, schedulers, or caches replace proven build infrastructure without justification.',
    source: 'human',
    category: SignalCategoryCode.EFC,
    areas: ['ci-cd'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'The repository maintains custom dependency graphs, task selection, scheduling, caching or comparable orchestration mechanisms despite suitable maintained alternatives.',
    consequences:
        'Homegrown scheduling, caching or dependency-discovery logic becomes a separate subsystem with its own correctness and maintenance obligations. If its assumptions differ from the actual workspace graph, it can omit required work or repeatedly execute unaffected targets. Custom infrastructure can be justified, but only when its benefits exceed ongoing validation and operating costs.',
    detection:
        'Inspect custom scripts and infrastructure for dependency discovery, affected-task selection, scheduling and caching. Compare their actual requirements and behavior with maintained alternatives and native workspace capabilities. Distinguish unnecessary reinvention from missing orchestration (CI-007).',
    remediation:
        'Configure suitable maintained dependency-aware orchestration, such as Turborepo or Nx when appropriate, and remove redundant custom mechanisms after establishing equivalent required behavior.',
    exceptions:
        'Custom infrastructure can be appropriate when established tools do not satisfy demonstrated requirements or when a small script is simpler than introducing a new orchestration system.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
