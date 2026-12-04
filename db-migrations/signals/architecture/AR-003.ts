import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'build-time-logic-leakage-into-runtime',
    name: 'Build-Time Logic Leakage into Runtime',
    summary:
        'Authoring-, test-, or build-only implementation enters production runtime without a corresponding runtime requirement.',
    source: 'human',
    category: SignalCategoryCode.ARC,
    areas: ['repository', 'backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `Production runtime imports or bundles authoring-only materializers, schema-validation logic, generation machinery or test-only code that is unnecessary for its actual responsibilities.`,
    consequences: `- Runtime dependency footprint and bundle complexity increase, and runtime consumers become coupled to authoring-time implementation.`,
    detection: `**Test-only artifacts:** Chapter 18 distinguishes keeping tests near production source for navigation from shipping test code in a size-constrained deliverable. Inspect the actual emitted binaries/bundles and deployment policy. Confirm test-only implementation is included unnecessarily and has material footprint or lifecycle costs; source co-location alone is not leakage.

Trace imports from runtime consumers to authoring, generation and validation modules. Distinguish erased type-only imports from value imports and runtime schemas, and inspect the actual emitted dependency graph or bundle before claiming runtime leakage. Determine which validation is required at runtime and which belongs exclusively to an earlier boundary.`,
    remediation: `Separate authoring/build implementation from runtime contracts and publish the required generated data or artifacts. Expose static types through suitable type-only interfaces when sufficient, and retain only the runtime validators needed for actual runtime boundaries. For test code kept near production source, configure build source sets, packaging or bundler exclusion so only authorized runtime content is deployed; preserve convenient navigation without requiring a separate runtime import boundary for tests.

Distinction: AR-002 concerns incompatible or privileged environment capabilities; this pattern concerns unnecessary lifecycle-stage dependencies even when browser-compatible.`,
    exceptions: `Runtime schema validation, generation or transformation is appropriate when required by the product or a runtime trust boundary. Sharing a static TypeScript type does not itself imply that its originating validation implementation is shipped to the client. Colocated tests are not a defect if the final artifact excludes them, and deployment of explicitly supported diagnostic functionality can be legitimate when its cost and security boundaries are assessed.`,
    supportingPublications: ['working-effectively-with-legacy-code'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['working-effectively-with-legacy-code'] as const satisfies readonly SignalSetSlug[];
export default signal;
