import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-053.md; database identity is allocated on import. */
const signal = {
    slug: 'reusable-component-forces-unrelated-dependency-adoption',
    name: 'Reusable Component Forces Unrelated Dependency Adoption',
    summary:
        'A consumer adopting one supported feature of a reusable component must also acquire unrelated modules or release dependencies with demonstrable cost.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['dependencies'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "A component groups capabilities that are consumed independently, causing clients of one capability to become dependent on unrelated modules, transitive requirements, or release changes. The source's **Common Reuse Principle** addresses the mismatch between component ownership and what consumers actually reuse; it does not demand a separate package for every function.",
    consequences:
        "- Independent consumers must upgrade, test, ship, or audit code and dependencies they do not use.\n- Unrelated changes expand consumers' compatibility surface and release coordination.\n- Resource-constrained targets may carry avoidable production artifacts when the packaging system cannot eliminate them.",
    detection:
        "Chapter 20's CRP pairs a container with the iterators it genuinely uses, while warning that publishing unrelated modules in one component forces consumers to consider unnecessary version, build or deployment changes. Establish whether clients must actually carry those dependencies: package export paths, dead-code elimination and stable public API isolation may already remove the cost.\nIdentify a real consumer and the smallest feature it requires from a component. Trace its **effective** runtime/build/packaging dependencies and the public release surface. Show that unrelated members impose a material cost (version churn, forced integration, incompatible transitive dependencies, shipped bytes or security review), not just that files share a package. Confirm whether tree shaking, subpath exports, conditional compilation or modular packaging already isolate those dependencies. Compare **DE-011** (large actual transitive footprint), **CC-050** (interface-level consumer coupling), and **CC-052** (components split across one change reason); avoid repeating the same finding.",
    remediation:
        'Group modules that are genuinely reused and released together; expose coherent subcomponents or separate packages when consumers have different dependency lifecycles. Preserve a simple primary API if useful, but allow targeted imports/builds without dragging in unrelated functionality. Use package and consumer builds to verify the cost reduction; consider the added versioning overhead before splitting.',
    exceptions:
        'A bundled application that ships as one unit may reasonably group unrelated features. Shared build-time utilities may not affect shipped consumers, and aggressive packaging optimizations may eliminate apparent coupling. A small cohesive library often benefits from one stable release instead of many tiny packages.',
    supportingPublications: ['clean-code-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-code-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
