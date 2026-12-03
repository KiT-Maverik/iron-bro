import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Agent 06 editorial seed from signals/ci/CI-013.md. */
const signal = {
    slug: 'artifact-transfer-overhead',
    name: 'Artifact Transfer Overhead',
    summary: 'Large artifacts are transferred between jobs when a cheaper execution strategy exists.',
    source: 'ai',
    category: SignalCategoryCode.EFC,
    areas: ['ci-cd'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: 'Jobs transfer large built artifacts even when local builds or narrower boundaries could be cheaper.',
    consequences: '- Network and artifact processing overhead can outweigh the saved computation.',
    detection: 'Measure artifact upload/download overhead against rebuilding or a different job split.\n\nInspect workflow artifact upload/download steps, payload contents, retention settings, cache behavior and cross-job dependencies. Compare bytes transferred, compression time, job wall time and whether outputs are actually consumed. Repeated artifacts are not automatically wasteful when isolated jobs need reproducible handoffs.',
    remediation: 'Measure artifact-transfer versus rebuild cost and select the cheaper reliable topology.\n\nOnly for redundant transfers, keep small reusable results in workspace/job caches when safe, reduce artifact scope or combine stages with compatible trust boundaries; preserve cross-run retention for required diagnostics and release audit evidence.',
    exceptions: 'Artifact sharing is appropriate for expensive builds or identical inputs across jobs.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
