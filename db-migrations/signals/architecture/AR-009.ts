import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'premature-abstraction',
    name: 'Premature Abstraction',
    summary:
        'Generic abstractions introduce indirection without a demonstrated variation, integration boundary or contract that justifies their cost.',
    source: 'ai',
    category: SignalCategoryCode.MNT,
    areas: ['repository'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `A generalized interface, factory, strategy registry, plugin hook or configuration layer is introduced for one stable case without demonstrated variation, isolation, compatibility or evolution needs. Consumers must navigate extra contracts and indirection for hypothetical futures, obscuring the actual behavior.`,
    consequences: `- A simple behavioral change must pass through several interfaces, adapters or registrations whose purpose adds no guarantee.
- New contributors and agents must trace forwarding layers to locate the actual implementation and may extend the wrong boundary.
- A speculative generic contract can freeze inappropriate assumptions, making later genuine requirements harder to support.

- Routine changes cross interfaces, implementations, factories or configuration that do not isolate meaningful variation, increasing review and debugging effort.
- Hooks and interchangeable implementations expand the supported surface, forcing coordinated changes or compatibility work across layers.
- Speculative boundaries can obscure simpler invariants or force consumers to understand selection mechanisms that no use case needs.`,
    detection: `Find the newly added abstraction and enumerate its concrete implementations, registrations and consumers. Identify the real volatility, integration boundary, test seam or committed requirement it protects, including external plugin consumers not in the repository. Walk a representative call path to see whether the layer makes an independent decision, enforces a contract or merely delegates to one implementation. Review historical and planned changes rather than speculating that variation might someday appear. Compare the complexity of a direct implementation with the proposed abstraction: number of artifacts, configuration branches, dependency edges, observable failure modes and maintenance tasks. Confirm an actual cost or risk and a safe simplification. A single implementation, an interface keyword or a factory name by itself is not a defect. Similar-looking domain concepts may need distinct semantics; avoiding duplicate syntax is not sufficient justification to merge them.`,
    remediation: `Remove unjustified indirection and unused options in a behavior-preserving series of small changes. Prefer a direct implementation until a credible, independently changing use case appears. Keep a narrow port where it truly isolates persistence, network, platform, plugin, testing or an externally supported interface; simplify its callers and verify compatibility, wiring and tests. Do not replace one speculative framework with another helper hierarchy.`,
    exceptions: `Single-implementation ports can be justified by genuinely unstable external dependencies, externally implemented extension points, real test seams, security boundaries, deployment ownership or promised compatibility. A small abstraction with documented immediate value may be preferable to repeated conditional logic. Do not simplify at the expense of a proven boundary.`,
    supportingPublications: [
        'secure-by-design',
        'clean-code-1e',
        'clean-code-2e',
        'clean-architecture',
        'a-philosophy-of-software-design',
        'dependency-injection-principles-practices-patterns',
        'agent05-refactoring-design-patterns-factory-method-1lqlgvj',
        'agent05-refactoring-design-patterns-abstract-factory-bbgfvq',
        'agent05-refactoring-design-patterns-builder-16obtk6',
        'agent05-refactoring-design-patterns-bridge-q81lla',
        'agent05-refactoring-design-patterns-command-19yejvg',
        'agent05-refactoring-design-patterns-strategy-p0pujm',
        'agent05-refactoring-design-patterns-visitor-55pdan',
        'code-complete-2e',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'secure-by-design',
    'clean-code-1e',
    'clean-code-2e',
    'clean-architecture',
    'a-philosophy-of-software-design',
    'dependency-injection-principles-practices-patterns',
    'code-complete-2e',
] as const satisfies readonly SignalSetSlug[];
export default signal;
