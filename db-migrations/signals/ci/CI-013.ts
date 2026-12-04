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
    problem:
        'CI stages repeatedly upload and download large build outputs despite a workflow topology in which the producer and consumers could use smaller, cheaper or more direct handoffs. The issue is unnecessary transfer relative to the measured compute saved, not the existence of artifact sharing itself.',
    consequences:
        'Serialization, compression, network transfer and artifact retrieval add wall time and runner resource use. When a small or inexpensive build is redistributed repeatedly, those costs may exceed rerunning the deterministic build; missing cache isolation or inconsistent artifacts can further complicate diagnosis.',
    detection:
        'Measure artifact upload/download overhead against rebuilding or a different job split.\n\nInspect workflow artifact upload/download steps, payload contents, retention settings, cache behavior and cross-job dependencies. Compare bytes transferred, compression time, job wall time and whether outputs are actually consumed. Repeated artifacts are not automatically wasteful when isolated jobs need reproducible handoffs.',
    remediation:
        'Measure artifact-transfer versus rebuild cost and select the cheaper reliable topology.\n\nOnly for redundant transfers, keep small reusable results in workspace/job caches when safe, reduce artifact scope or combine stages with compatible trust boundaries; preserve cross-run retention for required diagnostics and release audit evidence.',
    exceptions:
        'Artifact transfer is appropriate when reproducible one-time builds are expensive, downstream jobs require byte-identical inputs, security boundaries prohibit shared workspaces, or release and audit obligations demand retained artifacts. Compare the alternatives before changing topology.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
