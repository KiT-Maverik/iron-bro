import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/context/CX-007.md; PostgreSQL identity is allocated at import. */
const signal = {
    slug: 'lossy-agent-handoff',
    name: 'Lossy Agent Handoff',
    summary: 'Agent handoff summaries omit important constraints, decisions, and blockers.',
    source: 'ai',
    category: SignalCategoryCode.AIE,
    areas: ['agent-workflows', 'agent-context'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A multi-agent or restart handoff compresses task context into a summary but drops a necessary condition established earlier: the authorized scope, accepted design decision, unresolved blocker, required test, checked revision, or prohibition on an action. The issue is an incomplete handoff contract where receiving agents rely on the summary to resume safely, not every short summary.',
    consequences:
        "A receiving agent can repeat finished work, reverse accepted decisions, touch another owner's files, claim stale checks as current, or advance past an unresolved blocker. The source of divergence may be difficult to audit when decisions and limits were not persisted.",
    detection:
        "Inspect the repository-visible handoff template, state capture procedure, summary generation instructions, and representative transitions. Compare outgoing decisions, revision pointers, authorization boundaries, and unresolved issues with the receiving agent's startup context. Demonstrate that a missing item is required for the next action and not fetched reliably from another canonical record. A useful controlled test seeds a negative constraint and an incomplete check before a handoff, then verifies both survive. Summary length or absence of full chat history is not sufficient evidence.",
    remediation:
        'Define a minimal, structured handoff with objective, exact ownership and scope, immutable revision references, material decisions, completed checks, outstanding blockers, and next intended action. Use links to durable records rather than copying entire transcripts; validate critical fields and test continuation after compaction or restart. Avoid persisting unrelated private data.',
    exceptions:
        'Simple single-step delegation may have negligible persistent state. A reliable canonical project state loader can remove the need for verbose summaries; intentionally omitted incidental dialogue is not an error.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
