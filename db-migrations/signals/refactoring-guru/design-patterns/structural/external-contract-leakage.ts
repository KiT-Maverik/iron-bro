import type { PublishedSignalSeed } from '../../../../types.js';
import { SignalCategoryCode } from '../../../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../../../signal-sets/index.js';

/** Reviewed source: signals/refactoring-guru/design-patterns/structural/external-contract-leakage.md; historical RG-DP-004 remains provenance only. */
const signal = {
    slug: 'refactoring-guru-external-contract-leakage-across-module-boundaries',
    name: 'External Contract Leakage Across Module Boundaries',
    summary:
        'Vendor-specific types and operational conventions spread through domain consumers instead of remaining behind a controlled boundary.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['cross-cutting'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Business logic depends directly on provider-specific request shapes, error codes, retries or object models across many modules. Replacing or upgrading the provider then requires coordinated edits to unrelated consumers. This is the absence of an effective translation boundary where one is justified, not a demand to wrap every external function.',
    consequences:
        'Provider upgrades cause shotgun-surgery changes; domain tests require third-party fixtures and runtime services; provider quirks become de facto internal contracts. Different call sites may interpret errors or units inconsistently.',
    detection:
        'Trace external SDK or vendor types through package boundaries into domain services. Inspect a recent provider change or simulate a replacement: would multiple unrelated domain modules need provider-specific edits? Check whether units, version negotiation, type conversion, error mapping, retry policy or provider-specific error codes are independently repeated. Separate an actual provider-coupling cost from harmless imports of stable protocol types or an intentionally public SDK. Compare with `AR-018` (private cross-package imports), `AR-016` (redundant transformations) and `RG-CS-010` (shotgun surgery): cite one root cause rather than duplicates.',
    remediation:
        "Introduce a narrow port or **Adapter** at the boundary that converts only meaningful contracts: business values, errors, lifecycle and capabilities. Keep provider-facing objects inside the integration module and test the boundary against success, provider errors, version changes and cancellation. Verify that the adapter preserves information required by consumers rather than silently flattening distinct failure modes. Avoid a generic adapter framework; a single module function can suffice. If callers genuinely need the vendor API's full capabilities, expose that dependency deliberately.",
    exceptions:
        'Small, stable integrations and deliberately provider-specific applications may not benefit from translation. Generated clients and established framework contracts can be appropriate to consume directly. Do not duplicate vendor APIs one-to-one merely to claim architectural independence.',
    supportingPublications: ['refactoring-guru-design-patterns-adapter'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
