import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'missing-environment-boundaries',
    name: 'Missing Environment Boundaries',
    summary:
        'Server-only and client-safe capabilities or contracts are not separated by enforceable environment boundaries.',
    source: 'human',
    category: SignalCategoryCode.ARC,
    areas: ['repository', 'backend', 'frontend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `Packages expose server-only capabilities, internal implementation or environment-specific dependencies through interfaces consumed by incompatible environments, such as browser clients. The boundary is missing or insufficiently enforced.`,
    consequences: `- Client builds can acquire incompatible dependencies or unintended implementation code. Sensitive information or privileged capabilities may be exposed if the boundary is not enforced.`,
    detection: `Trace public package entrypoints, direct and transitive imports, type-only imports and actual runtime bundles across client/server boundaries. Check whether client-facing consumers can reach server-only modules and whether import restrictions or build checks prevent invalid dependencies.`,
    remediation: `Separate client-safe contracts and shared pure functionality from server-only implementation through coherent modules or package entrypoints and enforce their intended dependency boundaries. Use type-only imports when only static types are needed; verify emitted runtime dependencies. Server-side authorization must remain enforced independently of package structure.

Distinction: AR-003 concerns unnecessary build-time logic entering production runtime even when that logic is technically compatible with the environment. AR-022 concerns unjustified proliferation of entrypoints, not purposeful environment separation.`,
    exceptions: `Shared pure libraries and public contracts may legitimately serve both environments. Separate entrypoints are unnecessary when existing module boundaries reliably enforce the same distinction.`,
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
