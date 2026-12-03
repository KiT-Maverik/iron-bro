import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed agent-workflow source signals/skills/SK-022.md; no author-set database ID. */
const signal = {
    slug: 'skills-non-idempotent-agent-workflow',
    name: 'Non-Idempotent Agent Workflow',
    summary: 'Retrying a workflow creates duplicate resources instead of resuming existing work.',
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['agent-workflows', 'repository'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    description:
        'Repeating the same workflow creates extra branches, comments, or artifacts rather than safely continuing.',
    problem: 'Retries of interrupted agent workflows recreate PRs or artifacts instead of resuming.',
    consequences: '- Retries multiply side effects and complicate recovery.',
    detection:
        'Repeat or simulate the same agent operation twice and determine whether it creates duplicate branches, PRs, comments or artifacts rather than resuming.\n\n**Review procedure:** Locate state-changing agent/tool operations and their stable resource identity (issue, PR head/base pair, deployment key, import source path). Replay the same request or simulate a lost acknowledgement after a successful write; inspect whether a duplicate resource, comment, charge or import row is created. Compare behavior with intended multi-instance creation and provider idempotency guarantees, including concurrent callers. A mere repeated agent response without additional durable side effects is not the target.',
    remediation:
        'Check existence and state before creating; use stable operation identity and idempotent updates.\n\nCheck authoritative existing state before creation, prefer upserts and idempotency keys or unique database constraints for mutable resources, and re-query after ambiguous tool failures. Avoid race-prone local existence checks without server-side uniqueness where duplicate creation is costly. Test both sequential and concurrent retries.',
    exceptions:
        'Explicitly requested duplicate outputs are intentional.\n\nA user can explicitly request multiple independent artifacts, logs or versioned historical records; repeated execution is then intentional. A naturally idempotent read step needs no stateful deduplication.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
