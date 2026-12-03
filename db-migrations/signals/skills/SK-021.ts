import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed agent-workflow source signals/skills/SK-021.md; no author-set database ID. */
const signal = {
    slug: 'skills-missing-recovery-procedure',
    name: 'Missing Recovery Procedure',
    summary: 'Agent workflows lack instructions to recover after interruptions or failed tool calls.',
    source: 'ai',
    category: SignalCategoryCode.AIE,
    areas: ['agent-workflows'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: 'A failed or interrupted workflow has no documented recovery path.',
    consequences: '- Agents restart from scratch or leave resources half configured.',
    detection:
        'Simulate interruption and inspect the documented recovery path.\n\nDistinction: This concerns actions needed to resume or undo partially completed side effects after failure, not general state persistence.\n\n**Review procedure:** Inspect the workflow around an externally visible side effect such as file write, PR creation, commit, deployment, payment or publication. Introduce or reason through a failure after the effect but before the agent records completion; identify what persisted state can be queried, what must be retried, and which action safely rolls back partial work. A general narrative summary is insufficient if it cannot prevent duplicate or inconsistent side effects; conversely a stateless read operation needs no checkpoint.',
    remediation:
        'Document idempotent resume or rollback steps around meaningful side effects.\n\nDocument safe recovery at meaningful effect boundaries: discover whether prior writes committed, identify the canonical artifact, resume from the last verified step or execute a scoped rollback. Store durable non-secret state where required, and test timeout/partial-success paths with an idempotent retry. Avoid separate checkpoints when the provider already exposes authoritative operation status.',
    exceptions:
        'A trivial stateless task can simply be retried without special recovery machinery.\n\nIdempotent stateless analysis can simply restart. Workflows with transactional rollback and independently observable state may not require a custom recovery document.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
