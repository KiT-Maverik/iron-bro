import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'excessive-package-entry-points',
    name: 'Excessive Package Entry Points',
    summary: 'Packages add numerous public subpath entries without distinct justified responsibilities.',
    source: 'human',
    category: SignalCategoryCode.ARC,
    areas: ['api', 'repository'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `Package exports expose many independently named public subpaths that correspond only to incidental source-file organization, without distinct consumer, runtime or compatibility obligations. The API surface expands as implementation files multiply, increasing unsupported coupling.`,
    consequences: `Consumers can depend on implementation paths that later need changing together, and maintainers inherit an unnecessarily wide compatibility/test/documentation surface. Public exports can also accidentally expose environment-incompatible modules or defeat intended packaging boundaries.`,
    detection: `Inventory the actual public entrypoints from package.json exports, generated declarations, runtime/bundler resolution, package documentation and consumer imports. For each subpath, identify who needs it and whether it represents an independently versioned component, tree-shaking boundary, distinct runtime, optional dependency or isolated capability. Confirm that redundant subpaths create concrete client coupling or release burden, not merely a large count. Inspect whether merging entrypoints would instead pull server-only code into browsers or force needless dependencies. Compare AR-021 for unintended wildcard exposure; this signal concerns proliferation of *explicit* public entrypoints.`,
    remediation: `Consolidate entrypoints that share a supported consumer contract behind a coherent public package API, preserving distinct environment and optional-dependency boundaries. Migrate actual consumers and published declarations with a tested, documented compatibility plan when necessary. Introduce an export-review rule if the pattern recurs; avoid replacing a useful narrow subpath API with an oversized barrel.`,
    exceptions: `Separate server/browser, build/runtime, worker and independently loaded module entrypoints can be essential. Stable public subpath imports may legitimately improve bundle size, ownership or API clarity. A package intentionally serving many independent modules should not be forced into one entrypoint.`,
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
