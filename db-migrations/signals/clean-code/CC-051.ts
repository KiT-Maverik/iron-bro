import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-051.md; database identity is allocated on import. */
const signal = {
    slug: 'cyclic-dependencies-between-independently-managed-components',
    name: 'Cyclic Dependencies Between Independently Managed Components',
    summary:
        'A cycle in the component dependency graph forces otherwise separate packages or release units to coordinate builds, changes, or deployments.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['dependencies', 'repository'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Packages or separately managed components form a directed dependency cycle: A depends on B, B depends on C, and C depends on A. When those units are expected to compile, validate, evolve, or release separately, the cycle defeats their intended independence. A direct code import is only one possible source; cycles can arise through package exports, build dependencies, generated contracts, or configuration.',
    consequences:
        '- Changes in one component propagate through otherwise unrelated release/build units.\n- Independent testing and staged upgrades become difficult because no clean dependency order exists.\n- Initialization or loading may exhibit circular-import defects where the runtime is sensitive to order.',
    detection:
        "Chapter 20's ADP examples explicitly distinguish an intended independently releasable component graph from a group of files bundled within one release. Detect an actual strongly connected group across component boundaries, then show the build/release 'morning-after' problem, not just mutually importing methods. The chapter proposes moving a stable shared concept or introducing dependency inversion to break a cycle, while warning that package graphs evolve as systems grow.\nConstruct the **actual dependency graph** for the relevant production/build target, distinguishing runtime, type-only, test-only and build-time edges. Identify strongly connected components spanning intended package/release boundaries. Trace an actual build, deployment, versioning, or initialization constraint caused by the cycle. Do not equate a harmless cycle among internal modules inside one cohesive package with a cross-component architectural defect. Distinguish **AR-018**, which concerns access to private package internals regardless of whether a cycle exists, and **CC-009**, which concerns base-to-derivative dependency inversion.",
    remediation:
        'Move shared contracts to an appropriately owned stable component, invert a specific dependency through a consumer-owned interface, or merge inseparable units into one cohesive component when separation was artificial. Where runtime events are a natural boundary, use an explicit protocol rather than an opaque global registry. Validate with a dependency-graph check and a clean build that does not rely on accidental ordering.',
    exceptions:
        'Some language/tooling module cycles are legal and benign within a single deliberately cohesive unit. Type-only relationships, test fixtures and tooling tasks should be classified by their actual operational impact. Adding many artificial interfaces solely to make an acyclic graph is not necessarily an improvement.',
    supportingPublications: ['clean-code-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-code-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
