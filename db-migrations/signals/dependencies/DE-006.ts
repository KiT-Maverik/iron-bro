import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Individually tracked source: signals/dependencies/DE-006.md; IDs assigned by PostgreSQL. */
const signal = {
    slug: 'dependencies-unused-dependencies',
    name: 'Unused Dependencies',
    summary: 'Unused packages remain installed after implementation or migration changes.',
    source: 'ai',
    category: SignalCategoryCode.MNT,
    areas: ['dependencies', 'repository'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A package stays declared as a direct project dependency after its supported consumers and integration needs have disappeared. The declaration may still influence installation, audits or builds without providing a required capability.',
    consequences:
        '- Install and dependency-resolution work, supply-chain audit exposure and upgrade obligations remain without corresponding use.\n- Obsolete package integrations and shipped artifacts can increase build or deployment complexity, where the package actually participates in those paths.',
    detection:
        '1. Identify the declared package and original purpose using manifests, lockfiles, release history and scripts.\n2. Inspect static and dynamic consumers: imports, exports, plugin registration, framework configuration, CLI/build tools, generators, test runners, styles/assets and platform-specific entrypoints.\n3. Distinguish direct packages from transitive dependencies, peer contracts, optional integrations and build-only packages. A zero-import search is not enough.\n4. Confirm that no supported build, test, runtime or external integration still needs the declaration and that removal has a meaningful benefit.',
    remediation:
        "Remove an unneeded direct declaration and genuinely obsolete configuration, regenerate the lockfile using the project's package manager, then run relevant builds, tests and dynamic registration paths. Do not manually delete a required transitive package or remove a peer contract that a supported integration needs.",
    exceptions:
        'Peer and optional dependencies, runtime-discovered plugins, code generators, styles, compiler tooling and platform-specific packages may have no ordinary application import but still be required. A documented dormant integration or compatibility commitment can justify retention. For an unjustified **new** package, see DE-001; for broader abandoned code paths, see AR-012. Avoid duplicate findings for one cleanup.',
    supportingPublications: ['antipatterns-1998'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['antipatterns-1998'] as const satisfies readonly SignalSetSlug[];
export default signal;
