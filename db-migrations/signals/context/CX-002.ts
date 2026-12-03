import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/context/CX-002.md; PostgreSQL identity is allocated at import. */
const signal = {
    slug: 'context-overdose',
    name: 'Context Overdose',
    summary:
        'Agents unconditionally receive large volumes of task-irrelevant context instead of appropriately scoped guidance.',
    source: 'human',
    category: SignalCategoryCode.AIE,
    areas: ['agent-context', 'prompts'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Global instructions, monolithic context documents or mandatory reference-loading procedures supply substantial information regardless of its applicability to the current task.',
    consequences:
        '- Irrelevant material consumes context capacity, input tokens and processing time.\n- Task-relevant constraints compete with unrelated information for agent attention, creating a risk of overlooked requirements or inappropriate application of unrelated rules.\n- Repeatedly loading the same irrelevant material increases the cost of agent workflows.',
    detection:
        "Trace the context supplied to representative narrow tasks. Identify files or sections loaded unconditionally and evaluate their relevance to the task. Compare the amount of mandatory material with the context genuinely required for correct execution. Where practical, measure unnecessary input tokens and retrieval overhead. A large file alone does not establish a defect.\n\nInspect not only startup instructions but also repeated tool-response dumps, retrieved documents and history replays. Determine whether the material is needed for the immediate decision and whether the agent can retrieve it just in time. Large payloads are not defects without demonstrated irrelevance or harmful overhead.\n\nAWS guidance reinforces independently budgeted context components and relevance-filtered retrieval. Confirm that compaction preserves mandatory constraints and that context growth is not merely proportional to genuinely required task information.\n\nIn RAG pipelines, inspect whether broad retrieval candidates are filtered and reranked before entering model context; measure relevance of chunks and answer quality alongside token savings. Over-retrieval without a measured negative effect is a tuning opportunity, not an automatic defect.\n\n- Google's agent guidance evaluation highlights the cost of supplying lengthy unconditionally loaded instructions. Measure whether that material improves task success or only consumes context relative to an isolated baseline; do not remove universally necessary safety constraints.",
    remediation:
        'Keep universally applicable guidance concise. Organize specialized knowledge by task, domain or applicability and load it only when relevant. Assemble tightly coupled required context reliably, preferably through scoped composition where justified, rather than forcing the agent to rediscover every mandatory reference.\n\nDistinction: CX-001 concerns excessive fragmentation of context required together; this pattern concerns excessive inclusion of context not required for the task. Avoid solving one problem by introducing the other.\n\nUse task-relevant retrieval, lightweight references and concise tool results where appropriate. Keep critical constraints reliably available and avoid shifting a context-overload problem into CX-001-style fragmented mandatory discovery.',
    exceptions:
        'Global safety, governance and repository-wide constraints may legitimately apply to every task. API contracts may be relevant to frontend tests that exercise API-dependent behavior. A comprehensive context file can be appropriate for a genuinely broad task or a small repository where its contents are consistently relevant.',
    supportingPublications: [
        'ub-mode-guide-rev-3da62bf',
        'anthropic-effective-context-engineering-for-ai-agents',
        'google-cloud-production-ready-ai-agents-guide',
        'aws-agentic-ai-lens-agent-memory-cost',
        'aws-agentic-ai-lens-memory-context-rag',
        'microsoft-azure-rag-information-retrieval',
        'google-cloud-evaluate-agent-skills-context-window',
        'meta-thin-orchestrator-ai-agents',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'company-anthropic',
    'company-google',
    'company-amazon-aws',
    'company-microsoft',
    'company-meta',
] as const satisfies readonly SignalSetSlug[];
export default signal;
