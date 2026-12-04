import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'framework-overhead-mismatched-to-target-resource-budgets',
    name: 'Framework Overhead Mismatched to Target Resource Budgets',
    summary:
        "A project's frameworks and runtime stack impose avoidable resource costs that conflict with the constraints of its intended deployment platforms.",
    source: 'human',
    category: SignalCategoryCode.PRF,
    areas: ['infrastructure'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `The chosen application architecture or runtime stack adds material memory, CPU, disk, startup, download, energy or deployment overhead relative to the resources available on the **actual supported targets**, without a benefit that justifies that cost. The overhead may arise from several full frameworks, overlapping runtimes, heavy transitive packages, expensive initialization or components included unnecessarily in the delivered artifact.

Having several frameworks or many dependencies is **not** inherently a defect. A tool's existence in development dependencies or build tooling does not imply a production runtime cost.`,
    consequences: `- Startup time, memory consumption, responsiveness or energy use may be unacceptable on low-end or embedded devices.
- Bundle and installation size can exceed storage, network or distribution limits.
- Overlapping runtime layers may increase operational or maintenance complexity without proportionate product value.
- A solution that is convenient to develop may fail its supported environment or performance requirements.`,
    detection: `1. Establish the application's **explicit target environments and budgets**: hardware and CPU architecture, RAM, storage, network, startup latency, runtime availability, power consumption or other relevant requirements. Do not invent tight constraints when none are documented.
2. Inspect the application entrypoints, production dependency closure, runtime frameworks, packaging and build settings. Distinguish build-time/dev-only tools from dependencies actually shipped or executed on the target.
3. Compare the effective production artifact and representative measurements against those budgets: memory and CPU profiles, cold start, responsiveness, package/bundle size and deployment compatibility when measurable.
4. Attribute substantial measured or clearly evidenced costs to concrete components, and evaluate realistic lighter alternatives, native platform facilities, selective imports, tree-shaking or removing redundant runtime layers.
5. If there is no target-device access or performance profile, report a **hypothesis with a proposed measurement**, not a confirmed defect. Do not infer excessive cost from package count or framework names alone.

A finding is warranted when the resource budget is violated (or a material avoidable cost against a justified budget is evidenced), the overhead can be traced to the selected stack and a viable alternative or trade-off is identified.`,
    remediation: `Right-size the architecture to the supported devices and product requirements. Start by removing unused shipped code or avoidable duplicate runtimes, reducing expensive initialization and reviewing packaging and bundling. Replace or simplify frameworks only where profiling and compatibility analysis indicate a worthwhile improvement. Benchmark candidate changes on representative constrained targets and evaluate feature coverage, maintainability, accessibility, security and developer effort alongside resource savings.`,
    exceptions: `Multiple frameworks may be justified by distinct platform responsibilities, ecosystem integration, product complexity, team capabilities or an intentional reuse strategy. Hardware may be sufficient, or packaging and tree-shaking may eliminate most apparent dependency overhead. A large build-time toolchain that does not ship to the target is not this signal. Prefer a maintainable framework solution when the purported lightweight replacement yields negligible improvements or disproportionate complexity.

Distinguish this signal from DE-001 (unjustified dependency introduction), DE-005 (overlapping libraries), and DE-011 (excessive transitive dependency footprint). AR-023 concerns **fitness of the actual deployed runtime architecture to explicit resource budgets**, irrespective of the number of declared dependencies. Avoid reporting several findings for one underlying root cause.`,
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
