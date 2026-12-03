import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Agent 06 editorial seed from signals/ci/CI-003.md. */
const signal = {
    slug: 'commit-triggered-overvalidation',
    name: 'Commit-Triggered Overvalidation',
    summary: 'Frequent intermediate commits trigger expensive production-level checks unnecessarily.',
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
    description:
        'A development workflow launches production-grade validation on each intermediate agent commit even though fast checks would suffice until a defined quality gate.',
    problem:
        'Each iteration pays the cost of a broad production-level suite before the change is ready for full validation. This is a trigger and gate-scope problem, distinct from old jobs still running after newer commits.',
    consequences:
        '- Repeated expensive checks consume time and compute and delay agent feedback even when every run completes before the next commit.',
    detection:
        'Inspect draft/intermediate push triggers and the transition to Ready for Review. Compare the checks executed at each event, whether the fast subset provides meaningful minimum feedback, and whether broader required validation runs at the appropriate review, integration, manual or release gate.\n\nDistinction: Check the excessive scope and trigger of each intermediate check, not only whether obsolete jobs are cancelled.',
    remediation:
        'Run a limited, relevant fast gate on frequent intermediate Draft commits; trigger broader validation when a PR becomes Ready for Review and at required integration boundaries. Keep full validation available on demand when justified. Ensure subsequent changes receive the checks required by their current review state. Cancellation of obsolete runs is a separate optimization.',
    exceptions:
        'Every-commit full validation may be justified for high-risk changes or a small inexpensive suite; do not weaken required production gates.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
