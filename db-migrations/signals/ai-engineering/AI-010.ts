import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'agent-mutation-retries-lack-stable-operation-identity',
    name: 'Agent Mutation Retries Lack Stable Operation Identity',
    summary:
        'A retried or resumed side-effectful tool call uses attempt-specific identity rather than a stable logical-operation key or a verified outcome.',
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['agent-workflows', 'backend'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `A tool adapter or agent-runner retry path can invoke a non-idempotent mutation again after a timeout or checkpoint resume, using a new request/attempt ID or no deduplication key. The implementation lacks an outcome-reconciliation or logical-operation identity contract. Duplicate records or payments are possible effects, **not the signal's definition**.`,
    consequences: `Duplicate payments, messages, records or other irreversible effects; inconsistent task state after replay.`,
    detection: `- Identify retryable and resumable tool calls with external side effects. Inspect how the logical intent is identified across attempts and whether downstream idempotency, a transactional deduplication record or outcome reconciliation is guaranteed.
- Check the timeout-after-commit branch and whether a resumed checkpoint replays a completed operation as if it were new. A mocked lost acknowledgment can confirm the risk after code inspection.
- Report only when a retried non-idempotent action lacks an effective guarantee; a single observed duplicate record without such a design gap is an ordinary bug.

- Cloudflare documents durable task acceptance with idempotency keys for retryable webhooks. Review whether a logical task ID is preserved across retries and recoveries instead of assigning a new intent to every repeated notification.`,
    remediation: `- Bind retries and checkpoint resumes to a stable logical-operation ID, and use destination-supported idempotency, transactional deduplication or a status reconciliation protocol.
- Preserve separate IDs for genuinely separate user intents; constrain retries when safe replay cannot be guaranteed.`,
    exceptions: `- Pure reads, idempotent set-to-value operations and explicitly non-retryable effects may not need extra keys.
- A downstream system can already provide idempotency as part of the contract; avoid double implementation. AI-002 covers stopping runaway loops, not replay safety.`,
    supportingPublications: [
        'agent05-docs-agentic-ai-lens-agentrel06-bp04-html-1xoftot',
        'agent05-developers-agentic-patterns-long-running-agents-gadgz4',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-amazon-aws', 'company-cloudflare'] as const satisfies readonly SignalSetSlug[];
export default signal;
