import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Agent-workflow signal derived from signals/skills/SK-013.md; PostgreSQL owns UUID/index. */
const signal = {
    slug: 'skills-missing-continuation-handoff',
    name: 'Missing Continuation Handoff',
    summary:
        'A new agent cannot resume complex work from accessible task state and essential context without reconstructing the previous conversation.',
    source: 'human',
    category: SignalCategoryCode.AIE,
    areas: ['agent-context', 'agent-workflows'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Even when work has a canonical issue or PR, the next agent cannot identify the next action and essential constraints from its available links and context, and must reconstruct transient conversation history.',
    consequences: '- Agent handoffs become slow, duplicate earlier analysis and risk repeating decisions.',
    detection:
        'Try continuing the task as a fresh agent from the canonical work item and its linked references, without the previous chat. If stages, constraints, blockers and the next action are already clear, this is not a finding. GH-003 is about missing durable progress; CX-007 is about details omitted from an existing handoff.\n\nFor long-running agent work, verify that a new session can recover authoritative task state, completed work, remaining tests, blockers and the next safe step. Distinguish missing task continuity from runtime state duplication (AI-008) and from missing control-plane validation of cross-agent handoffs (AI-005).',
    remediation:
        'Make the canonical PR/issue and its references sufficient to resume work. Add a short continuation note only for essential context that cannot otherwise be found; avoid maintaining a second competing checklist.\n\nWhen existing issues, PRs or persisted state do not suffice, persist a concise canonical progress artifact and resumption instructions; do not duplicate already sufficient PR context. Missing crash-safe runtime checkpoints for accepted agent work are a separate implementation concern in AI-024.',
    exceptions:
        'No extra handoff artifact is needed when the existing PR checklist, comments and linked docs already let a new agent resume immediately. Simple tasks may need no special handoff at all.',
    supportingPublications: [
        'anthropic-effective-harnesses-long-running-agents',
        'openai-running-agents',
        'aws-agentic-ai-reliability-design-principles',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'company-anthropic',
    'company-openai',
    'company-amazon-aws',
] as const satisfies readonly SignalSetSlug[];
export default signal;
