import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Curated from signals/frontend/FE-001.md; cited article candidates require integration acceptance. */
const signal = {
    "slug": "frontend-monolithic-components",
    "name": "Monolithic Components",
    "summary": "Oversized UI components combine unrelated responsibilities and prevent focused reuse and testing.",
    "source": "human",
    "category": "ARC",
    "areas": [
        "frontend"
    ],
    "architectureStyles": [],
    "languages": [],
    "frameworks": [],
    "runtimes": [],
    "ecosystems": [],
    "tools": [],
    "agentEnvironments": [],
    "problem": "A UI component owns rendering, data orchestration, and unrelated behaviors instead of bounded responsibilities. A related manifestation is accumulating multiple independently meaningful UI components in one file without a coherent reason.",
    "consequences": "Independent feature changes require touching and retesting a shared owner; unrelated fetch/error/navigation flows can affect each other. Dense combined state/effect graphs make failures harder to isolate, and reusable behaviors cannot be exercised without unrelated UI setup. These consequences must be demonstrated on actual consumers, not presumed from file length.",
    "detection": "Inspect representative UI components and the modules that import them. Trace one data-fetching path, domain decision, interaction, and view update: are independent concerns tied to the same state/effect lifecycle, or does every unit test need unrelated services? Map which props, state variables, effects, and handlers actually change together. Compare a recent change or test setup to establish practical coupling, not a line-count threshold. Check whether local child components are cohesively scoped, and distinguish a single focused complex feature from multiple independent responsibilities before reporting.",
    "remediation": "Split along stable behavior and ownership boundaries: keep rendering responsibilities in focused components, extract reusable domain rules and data orchestration into services/hooks/composables when they are independent, and expose explicit inputs/outputs. Preserve user-visible behavior and state lifetime when moving children or lifting state. Add regression tests for interactions, error/loading states, and lifecycle behavior; avoid splitting every small helper into a new file.",
    "exceptions": "A larger component or file is justified when its behavior and local subcomponents are cohesive and splitting would add needless indirection.",
    "supportingPublications": null,
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
