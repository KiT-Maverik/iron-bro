import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed agent-workflow source signals/skills/SK-017.md; no author-set database ID. */
const signal = {
    slug: 'skills-missing-implementation-discovery',
    name: 'Missing Implementation Discovery',
    summary: 'Agents implement functionality without first checking reusable code and canonical contracts.',
    source: 'ai',
    category: SignalCategoryCode.AIE,
    areas: ['agent-workflows', 'repository'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: 'Agents implement a new mechanism before searching for existing reference implementations.',
    consequences: '- Reinvented solutions duplicate or conflict with established code.',
    detection:
        'Verify agents search for existing functionality before adding parallel implementations.\n\n**Review procedure:** Inspect the agent-facing instructions, code-search capabilities and newly added files in one scoped change. Identify an existing canonical interface, implementation or generator that already provides the requested feature, then trace the new implementation to concrete duplicated behavior or conflicting contracts. Check whether the agent had reasonable access to discover the existing code and whether architectural differences justify a new implementation. A second implementation is not inherently a defect when integration boundaries, versions or isolation goals genuinely differ.',
    remediation:
        'Require searching existing code and canonical examples before creating new mechanisms.\n\nAdd a scoped discovery step that names likely modules, searches imports and shared contracts, and checks existing code paths before implementation. Reuse the existing abstraction when it fits; otherwise document the new capability or boundary and test interoperation. Do not require a full-repository search on every small edit.',
    exceptions:
        'A genuinely novel feature may need a new implementation after appropriate discovery.\n\nA genuinely novel feature, deliberately independent deployment or compatible phased replacement can justify new code after appropriate discovery. Reusing an unsuitable abstraction can be worse than a clean implementation.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
