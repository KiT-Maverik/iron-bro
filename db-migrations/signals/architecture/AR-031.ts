import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'plugin-extensions-leak-into-core-responsibilities',
    name: 'Plugin Extensions Leak into Core Responsibilities',
    summary:
        'Extension-specific behavior or direct dependencies between plugins erode the isolation promised by a plugin architecture.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `The application core contains extensive plugin-specific conditionals or business rules, or plugins directly depend on peers' internals to operate. Adding or changing an extension then requires touching unrelated extensions or the supposedly stable core.`,
    consequences: `- A specialized plugin change unnecessarily requires editing shared core logic or unrelated extensions; in-process plugins may still be deployed together by design.
- Extension testing and independent delivery become difficult.
- New plugins amplify hard-coded branches and dependency cycles.`,
    detection: `First verify an intended host/extension contract and the changes that should be isolated by it. Inspect registration/loading, host extension points, imports and dependency graph. Find core switches keyed by plugin identity, plugin-specific processing embedded in the common path or plugins accessing peers' private implementations; then demonstrate how adding or changing one extension forces a core/peer edit beyond stable contract maintenance. Keep normal registry dispatch, compatibility validation and intentionally shared host infrastructure out of the finding. A conventional module system is not necessarily a plugin platform.`,
    remediation: `Move proven extension-specific behavior behind explicit, cohesive host extension points; keep registration, lifecycle management and common policy in the core. Use adapters where extension protocols differ, version contracts when independently maintained versions must coexist, and constrain/document foundational plugin dependencies. Verify plug-in discovery, loading, compatibility, fallback and lifecycle tests; do not require a separately deployable plugin system when all plugins ship together.`,
    exceptions: `The core must know how to discover, validate and load plugins; configuration-specific dispatch and deliberately bundled plugins can be appropriate. Some extensions legitimately depend on foundational extensions if compatibility and lifecycle are defined. AR-005 concerns general decomposition; this signal concerns promised host/extension isolation.`,
    supportingPublications: ['software-architecture-patterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['software-architecture-patterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
