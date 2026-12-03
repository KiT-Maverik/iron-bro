import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Agent-workflow signal derived from signals/skills/SK-002.md; PostgreSQL owns UUID/index. */
const signal = {
    slug: 'skills-responsibility-leakage',
    name: 'Responsibility Leakage',
    summary: 'Tasks or decisions spill across agent roles, tools, or architectural layers without clear ownership.',
    source: 'human',
    category: SignalCategoryCode.AIE,
    areas: ['agent-workflows', 'agent-personas'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: 'A reviewer, implementer, or tool takes decisions outside its intended responsibility.',
    consequences: '- Ownership becomes ambiguous and independent checks can be bypassed.',
    detection:
        'Map role permissions and duties; identify actions crossing assigned review or implementation boundaries.\n\n**Confirmatory review:** Locate checked-in role or workflow definitions and the actual tool permissions. Trace the specific action taken by a reviewer, implementer or publication agent across ownership boundaries; identify whether it approved its own work, edited protected scope or bypassed a gate. Verify whether the role was intentionally delegated that responsibility or the next authorized step explicitly requested a handoff. Sharing knowledge or expertise does not mean responsibilities are incorrectly owned.',
    remediation:
        'Assign implementation, review, authorization and publication responsibilities explicitly to relevant roles.\n\nDefine who authors, independently checks, approves, publishes and may alter each artifact, then enforce those boundaries in workflow permissions and task instructions. Allow explicit authorized role combinations where independence is unnecessary and verify that handoffs do not silently bypass an approval gate.',
    exceptions:
        'One person or agent may take multiple roles when no independent separation is required. A small team may legitimately combine author and implementer roles; the concern is only a separation contract that was expected but violated.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
