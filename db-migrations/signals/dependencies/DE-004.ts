import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Individually tracked source: signals/dependencies/DE-004.md; IDs assigned by PostgreSQL. */
const signal = {
    slug: 'dependencies-trivial-dependency-overuse',
    name: 'Trivial Dependency Overuse',
    summary:
        'External packages are used for trivial operations adequately provided by the language or standard library.',
    source: 'human',
    category: SignalCategoryCode.MNT,
    areas: ['dependencies'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A project introduces or retains external dependencies for simple operations already adequately supported by the language, standard library or existing project capabilities.',
    consequences:
        '- Dependency graph size, supply-chain exposure, update obligations and audit scope increase for negligible functional benefit.',
    detection:
        'Inspect the dependency manifest, actual imports and call sites, and the lockfile for the small utility. Reproduce the exact behavior—including mutation, locale/Unicode handling, errors, supported platform versions, and edge cases—with the candidate native alternative. Check whether removing the package actually reduces the deployed/resolved graph; a tiny wrapper may still provide a valuable compatibility contract. Only report after proving behavioral equivalence and a material avoidable upkeep or supply-chain cost.',
    remediation:
        'Prefer straightforward native or existing implementations when they satisfy the same contract with lower overall maintenance and dependency cost.\n\nDistinction: DE-001 concerns unjustified dependency introduction generally; DE-005 concerns accumulation of overlapping libraries. This pattern specifically concerns dependencies providing negligible functionality beyond readily available alternatives.',
    exceptions:
        'Small packages can be justified by portability, nontrivial semantics, security-sensitive behavior or a genuinely useful compatibility guarantee.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
