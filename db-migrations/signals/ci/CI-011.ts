import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Agent 06 editorial seed from signals/ci/CI-011.md. */
const signal = {
    slug: 'obsolete-ci-run-execution',
    name: 'Obsolete CI Run Execution',
    summary: 'Outdated pipeline runs continue consuming resources after newer revisions supersede them.',
    source: 'human',
    category: SignalCategoryCode.EFC,
    areas: ['ci-cd'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    description: 'Obsolete PR commits continue expensive jobs after a newer commit supersedes them.',
    problem: 'CI runs from superseded commits continue consuming time and resources.',
    consequences: '- CI capacity is consumed by results no longer useful for the current revision.',
    detection: 'Inspect workflow concurrency behavior after consecutive revisions. Flag obsolete runs consuming resources when their results can no longer inform the latest PR, independently of the quality-gate scope.\n\nConfirm the workflow\'s trigger set and concurrency group actually permit superseded PR revisions to run simultaneously. Compare run SHAs and timestamps after rapid pushes, measure avoidable runner-minutes, and exclude publish, release, audit and irreversible operations from automatic cancellation. A cancelled run that produces required independent evidence is not obsolete.',
    remediation: 'Apply concurrency groups and cancel-in-progress where cancelling stale validation is safe.\n\nUse a stable PR- or branch-scoped concurrency key for cancellable validation, retain distinct keys for independent workflows, and explicitly test rapid successive pushes and protected release workflows before relying on cancellation.',
    exceptions: 'Deployment, audit, or migration jobs may require completion regardless of newer commits.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
