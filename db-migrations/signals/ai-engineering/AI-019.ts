import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'agent-tool-orchestration-omits-reuse-for-stable-repeated-reads',
    name: 'Agent Tool Orchestration Omits Reuse for Stable Repeated Reads',
    summary:
        'The orchestration repeatedly calls expensive read tools for unchanged task state because it lacks usable result reuse or a freshness policy.',
    source: 'ai',
    category: SignalCategoryCode.PRF,
    areas: ['agent-workflows'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `The tool contract or agent runner discards stable read results between related steps, offers no reference to previous results, or issues equivalent reads whenever the model asks again despite having a valid result. This creates an **unnecessary work decision in the tool layer**. A trace with two similar calls is a clue, not proof that repeated retrieval is wrong.`,
    consequences: `Avoidable token, API and latency costs; external service load and possible quota exhaustion.`,
    detection: `- Inspect result lifetime, task-state storage, cache keys and freshness/invalidation rules for expensive read-only tools; determine whether stable results are accessible at subsequent decision points.
- Compare representative traces grouped by effective identity, arguments, source version and freshness requirement. Establish that an earlier result was still valid and unnecessary repeated invocations have material cost or latency.
- Do not conclude from identical tool names alone: polling, independent corroboration and state changes can require repeat reads.`,
    remediation: `- Expose task-scoped references to stable results, or implement identity-safe caching, deduplication or batching where measured repetition warrants it.
- Define freshness and invalidation rules; permit explicit refresh when the task demands current state. Do not cache effectful operations merely because arguments repeat.`,
    exceptions: `- Current-state checks, security-sensitive reads, retry after an error and genuine verification may demand fresh calls.
- Minimal or cheap operations may not justify additional caching complexity. MC-003 concerns overlapping _capabilities_; AI-019 concerns reusing already obtained _results_.`,
    supportingPublications: [
        'agent05-docs-agentic-ai-lens-agentcost04-bp01-html-9inyks',
        'agent05-docs-agentic-ai-lens-agentperf06-bp01-html-177yqkw',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-amazon-aws'] as const satisfies readonly SignalSetSlug[];
export default signal;
