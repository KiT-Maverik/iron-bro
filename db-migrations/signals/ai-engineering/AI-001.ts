import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'autonomous-agent-loop-replaces-a-deterministic-workflow',
    name: 'Autonomous Agent Loop Replaces a Deterministic Workflow',
    summary:
        'A fixed, reliably expressible sequence is delegated to an autonomous model-driven loop without a demonstrated need for dynamic planning.',
    source: 'ai',
    category: SignalCategoryCode.AIE,
    areas: ['agent-workflows'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `A feature whose steps and branch conditions are already known invokes an agent to repeatedly choose the next operation. The implementation adds prompts, routing, model calls, or autonomous retries where ordinary code or a constrained workflow could express the behavior and invariants directly.`,
    consequences: `- Variable latency, token expense and error modes are introduced without a corresponding capability gain.
- Business logic becomes harder to test, reproduce and reason about than an equivalent deterministic implementation.`,
    detection: `- Trace a representative end-to-end request and identify each model-controlled decision; distinguish genuine unknown subtasks from fixed business rules.
- Inspect orchestration code and prompts: could a straightforward function, state machine or bounded prompt chain produce the same required outcome? Compare correctness, costs and maintainability on representative cases before reporting.
- Confirm that unnecessary autonomy causes a meaningful trade-off; an LLM call alone is not sufficient evidence.

For a simple one-index knowledge lookup, evaluate whether a fixed retrieval pipeline meets the requirement before adopting agentic RAG. Microsoft documents multistep cross-source queries as a distinct case where the reasoning loop can add value; preserve that exception and compare accuracy, latency and cost on actual tasks.`,
    remediation: `- Move fixed transitions, validation and policy into ordinary code. Reserve model decisions for ambiguous interpretation, planning or variation the application actually needs.
- Where some reasoning is useful, constrain the model to a well-defined subtask and evaluate a simpler workflow against the autonomous baseline.`,
    exceptions: `- Open-ended tasks with unknown steps, evolving evidence or complicated tool exploration may justify autonomous loops.
- A small bounded prototype may accept extra orchestration when its constraints and trade-offs are explicit.`,
    supportingPublications: [
        'agent05-www-research-building-effective-agents-11ko12u',
        'agent05-learn-guide-ai-agent-design-patterns-jdyu0e',
        'agent05-docs-architecture-choose-design-pattern-agentic-ai-system-d5p0p9',
        'agent05-developers-guides-evaluation-best-practices-l4vrq',
        'agent05-learn-rag-rag-agentic-1jev196',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'company-anthropic',
    'company-microsoft',
    'company-google',
    'company-openai',
] as const satisfies readonly SignalSetSlug[];
export default signal;
