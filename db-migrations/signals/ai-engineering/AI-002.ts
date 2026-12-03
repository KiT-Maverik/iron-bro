import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'agent-loop-has-no-effective-stop-or-recovery-boundary',
    name: 'Agent Loop Has No Effective Stop or Recovery Boundary',
    summary:
        'Repeated model or tool execution can continue, retry, or exhaust resources without bounded termination and a defined failure outcome.',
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
    problem: `The agent runner recursively calls the model and tools, retries failures, or delegates additional work without enforceable stopping conditions appropriate to its risk. Tool errors, cancellation or maximum-turn exhaustion do not reliably transition the request to a defined failed, paused or escalated state.`,
    consequences: `- Runaway tool calls, unexpected cost or long-lived resource occupancy.
- Repeated side effects and misleading claims of completion after the agent actually stopped or failed.`,
    detection: `- Inspect agent-loop code, retry policies, timeout/cancellation handling, step and budget limits, and whether tool failures are surfaced as distinct terminal or resumable outcomes.
- Exercise a failing tool, repeated no-progress responses, exhausted limits and interrupted approval. Verify the runner stops, records an outcome and does not silently mark success.
- A built-in SDK max-turn limit can satisfy part of the requirement; evaluate the effective behavior rather than demanding custom counters.

Monitor actual run-level resource consumption and abnormal invocation growth where operationally relevant; periodic billing alone cannot enforce timely run termination.

**OWASP-specific code check:** Audit stop, budget, circuit-breaker and error/fan-out handling in the runner across subagents. OWASP's cascade threat is an effect: establish the absent runtime budget or isolation control in code before reporting this signal. Do not require an emergency global kill-switch for a trivial read-only prototype.`,
    remediation: `- Define measurable completion and stop conditions plus task-appropriate run budgets; distinguish retryable errors from terminal failures.
- Use bounded backoff, circuit breakers or human escalation when justified; persist resumable state only where continuation is supported and safe.
- Make limit exhaustion and unresolved approval visible to callers rather than returning a fabricated completed answer.`,
    exceptions: `- Exploratory or intentionally long-running agents may require generous or dynamically allocated budgets if they still have enforceable controls and monitoring.
- A managed runner may already enforce the necessary limits; duplicated safeguards are not inherently better.`,
    supportingPublications: [
        'agent05-developers-agents-running-agents-ud1ich',
        'agent05-www-research-building-effective-agents-11ko12u',
        'agent05-docs-agentic-ai-lens-agentops04-bp03-html-27fdd3',
        'agent05-docs-agentic-ai-lens-agentcost07-html-4kcxez',
        'source-owasp-aisvs-1-0',
        'source-owasp-agentic-top-10-2026',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'company-openai',
    'company-anthropic',
    'company-amazon-aws',
    'source-owasp-aisvs-1-0',
    'source-owasp-agentic-top-10-2026',
] as const satisfies readonly SignalSetSlug[];
export default signal;
