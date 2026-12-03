import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'retrieval-errors-are-collapsed-into-a-successful-fresh-data-contract',
    name: 'Retrieval Errors Are Collapsed Into a Successful Fresh-Data Contract',
    summary:
        'The retrieval adapter hides failure, absence and staleness behind one successful result shape, allowing the agent to claim current evidence it never obtained.',
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['rag', 'model-integration'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `A retrieval adapter catches timeouts, authorization errors or empty responses and returns an ordinary success-like value, or silently substitutes unmarked cached/model knowledge without a freshness/status distinction. The downstream prompt and action policy therefore cannot tell verified current data from a failed lookup. The candidate is a **lossy error/freshness interface**, not the fact that a network request failed.`,
    consequences: `- Time-sensitive answers and downstream actions can rely on outdated or fabricated state.
- Operators and users cannot distinguish a legitimate current lookup from a degraded response.`,
    detection: `- Inspect retrieval-tool return types and exception handlers: can consumers distinguish \`success\`, \`no match\`, \`unavailable\`, \`stale fallback\` and \`unauthorized\` when those distinctions matter for the task?
- Follow those values through model prompts, response assembly and effectful action gates, including cache timestamps. Test deterministic failed and stale lookups, but identify the code path that erases the status before reporting.
- Confirm a task requirement for current verified information. Do not treat a transparent degraded answer or optional retrieval as a defect.

**OWASP-specific code check:** OWASP discusses fail-closed behavior in security-sensitive RAG pipelines. Inspect error/status contracts so missing authorization or required fresh data cannot silently become 'verified success'; optional information retrieval can legitimately degrade transparently instead of failing every request.`,
    remediation: `- Preserve meaningful status, provenance and as-of timestamps in the retrieval contract. Require the downstream answer/action boundary to honor the freshness requirement.
- Use a documented task-specific fallback policy; let low-risk informational requests degrade transparently, and block or defer effects that actually require verified current state.`,
    exceptions: `- Optional web/retrieval augmentation is not necessarily required for timeless questions; a clean \`no match\` can be legitimate success.
- Bounded and clearly marked stale-cache operation can be acceptable. CX-009 concerns outdated engineering evidence, while this signal concerns runtime retrieval-result semantics.`,
    supportingPublications: [
        'agent05-docs-agentic-ai-lens-agentrel05-bp03-html-1nqj8k7',
        'agent05-learn-concepts-retrieval-augmented-generation-3bni5f',
        'source-owasp-rag-security-cheat-sheet',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'company-amazon-aws',
    'company-microsoft',
    'source-owasp-rag-security-cheat-sheet',
] as const satisfies readonly SignalSetSlug[];
export default signal;
