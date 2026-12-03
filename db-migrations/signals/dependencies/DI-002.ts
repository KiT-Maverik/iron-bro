import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/dependencies/DI-002.md. Database IDs and indexes are not authored. */
const signal = {
    slug: 'dependencies-pluggable-implementations-forced-into-uniform-construction-signatures',
    name: 'Pluggable Implementations Forced into Uniform Construction Signatures',
    summary:
        'A plugin or dependency-resolution convention requires unrelated implementations to expose the same constructor shape, making implementation-specific dependencies and lifetimes difficult to express.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['dependencies', 'backend'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A late-binding mechanism selects an interchangeable implementation by configuration or reflection, but can instantiate it only when every implementation has an identical constructor signature (often no arguments or one generic settings object). This forces implementations with different real requirements to create their own dependencies, pull configuration from global state, accept meaningless parameters, or use an extra hierarchy of factories with the same restriction.\n\nThe problem is a **mechanical construction constraint leaking across implementation boundaries**, not a useful common behavioral interface. The public operations of interchangeable implementations often should be compatible; their constructors need not be identical.',
    consequences:
        "- New implementations cannot declare their own dependencies without breaking the loader's implicit construction convention.\n- Implementations duplicate connection setup or hide configuration/service access, undermining substitution, tests and ownership of resources.\n- Related services cannot consistently share a correctly scoped instance when each implementation creates its own.\n- Reflection-only setup may defer errors until plugin activation and make deployment-specific construction failures hard to diagnose.",
    detection:
        "**Factory registration versus forced constructor convention (van Deursen & Seemann, Chs. 13–15):** Container registration APIs commonly support explicitly supplied factory delegates, primitive parameters or typed configuration adapters for constructors that do not fit auto-wiring. Inspect whether a loader's uniform-constructor requirement is truly unavoidable, or a policy imposed despite a supported composition-side factory registration. Conversely, a factory with a specific configuration contract is not automatically overengineering; if no alternative implementation has different dependencies or the plugin boundary legitimately standardizes its bootstrap signature, do not report this signal.\n\n1. Identify a supported late-binding or plugin registration mechanism, the contract used to choose implementations, and the exact instantiation operation (for example reflective default-constructor activation, constructor-name conventions or a fixed `new Constructor(config)` call).\n2. Inspect at least two meaningful implementations or one realistic supported extension: compare their required resources, configuration, lifetimes and contextual dependencies against the mandated signature.\n3. Determine whether code introduces hidden configuration reads, runtime service location, optional arguments used as shims, static defaults, or per-instance construction merely to obey the loader convention. Establish an actual extensibility or lifecycle cost, not just a theoretical preference for DI.\n4. Distinguish a deliberately specified **plugin entrypoint protocol** (which can reasonably have a uniform API) from a constraint that needlessly propagates to every internal service.\n5. Compare against **DI-001** (hidden consumer-side dependency lookups) and **CC-035** (construction embedded in business operations): select the signal describing the _primary causal limitation_, avoiding repeated findings for the same implementation.",
    remediation:
        'Move implementation-specific assembly to a composition/activation boundary that can use registered constructors, typed factory callbacks, builder functions or explicit creation metadata. Keep the _behavioral_ plugin contract stable while allowing each implementation to receive its actual required collaborators and correct scope. If late binding is necessary, validate plugin availability and construction at startup/activation with actionable errors; document the supported extension protocol. Prefer a simple explicit map of factory functions over elaborate reflection/factory hierarchies when it satisfies the real use case.',
    exceptions:
        'A stable protocol may intentionally require a uniform, parameterless module entrypoint, serializer constructor or plugin bootstrap function. This is legitimate when that boundary is expressly designed for independent deployment and delegates complex construction to a controlled scope. Small immutable components with identical constructors need no refactor. No finding is justified without an actual supported variation or maintenance/lifetime cost; a constructor convention alone is not evidence of a defect.',
    supportingPublications: ['dependency-injection-principles-practices-patterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'dependency-injection-principles-practices-patterns',
] as const satisfies readonly SignalSetSlug[];
export default signal;
