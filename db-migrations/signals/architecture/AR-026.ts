import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'architecture-sinkhole-from-pass-through-layers',
    name: 'Architecture Sinkhole from Pass-Through Layers',
    summary:
        'A material share of request paths crosses mandated layers that provide no useful processing or isolation at those hops.',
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
    problem: `A layered application routes many ordinary operations through separate presentation, service and persistence components that only relay values or method calls. These layers increase indirection and change surface without adding validation, policy, aggregation, transformation or an independently useful boundary.`,
    consequences: `- Routine modifications require touching multiple proxy classes and interfaces.
- Request tracing and testing involve extra components; networked pass-throughs can also increase latency.`,
    detection: `Trace several representative, relevant request paths from entrypoint to persistence. For each hop, distinguish routing-only delegation from an effective contract, authorization, transaction boundary, observability point, test seam or independently deployable interface—even when no data is transformed. Confirm material prevalence or concrete change amplification (for example, the same harmless API change requiring edits in several empty wrappers); an isolated forwarding method is not enough. The book's approximate 80/20 example is a heuristic, not an objective threshold. If representative paths or change evidence are unavailable, report a hypothesis rather than a confirmed sinkhole.

**Testing consequence of excess layers (Khorikov, Ch. 8):** Trace whether a simple domain operation is scattered across numerous relay abstractions, forcing maintainers to reconstruct a workflow across files and encouraging separate mocked tests for each layer instead of testing the full meaningful behavior. Confirm the layers contribute no stable policy, ownership or test seam before proposing simplification. The author's illustrative three-layer arrangement is not a universal architecture requirement.

A pass-through stored procedure introduced temporarily during a method rename is a legitimate compatibility seam while old callers remain. Inspect whether it still conveys authorization, stable interface, transactions or a live deprecation requirement before concluding the wrapper has no value.`,
    remediation: `Remove or merge demonstrated redundant forwarding components only where required contracts, policies and isolation remain intact; alternatively document a deliberately open layer for a narrow request path. Inspect callers and dependency direction before bypassing a hop, and verify authorization, transaction scope, regression tests and relevant latency or maintenance outcomes after a change. A layer that meaningfully isolates change is not redundant simply because it forwards data.`,
    exceptions: `Thin adapters may intentionally preserve public contracts, dependency inversion, observability, transactions, authorization or migration flexibility. Small pass-throughs can be cheaper than making consumers depend on infrastructure details. Distinct from AR-016, which addresses unnecessary data mapping rather than forwarding-layer topology.`,
    supportingPublications: [
        'refactoring-databases',
        'unit-testing-principles-practices-patterns',
        'software-architecture-patterns',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'refactoring-databases',
    'unit-testing-principles-practices-patterns',
    'software-architecture-patterns',
] as const satisfies readonly SignalSetSlug[];
export default signal;
