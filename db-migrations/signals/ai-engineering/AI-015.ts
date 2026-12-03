import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'agent-resource-limits-do-not-follow-tenant-work-downstream',
    name: 'Agent Resource Limits Do Not Follow Tenant Work Downstream',
    summary:
        'A tenant can monopolize shared model, memory or tool capacity because limits apply only to the ingress request.',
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
    problem: `An accepted request spawns agent loops, subagents or background tool calls whose resource usage is not charged against the originating tenant's effective budget. Edge request throttling cannot constrain downstream fan-out.`,
    consequences: `Noisy-neighbor degradation, unexpected spend and starvation of other tenants.`,
    detection: `Trace tenant identity and quota accounting through asynchronous delegation, model calls and tools. Load-test synthetic tenants with different task fan-out and verify that one cannot exhaust shared capacity beyond its intended allocation.

**OWASP-specific code check:** Inspect quota and budget propagation through recursive agent calls, tool timeouts and tenant-attributed fan-out. A global kill-switch is a high-assurance consideration, not an automatic requirement for every agent installation; choose limits by actual resource and user impact.`,
    remediation: `Propagate tenant attribution and enforce budgets or fair scheduling at relevant shared resource boundaries; use bounded fan-out and cancellation with workload-appropriate limits.`,
    exceptions: `Dedicated capacity or a single-user installation may not need tenant quotas. Existing infrastructure controls can suffice if they cover actual downstream usage. AI-002 concerns per-run termination, not cross-tenant fairness.`,
    supportingPublications: ['agent05-docs-agentic-ai-lens-agentperf07-bp02-html-1yn2cs8', 'source-owasp-aisvs-1-0'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'company-amazon-aws',
    'source-owasp-aisvs-1-0',
] as const satisfies readonly SignalSetSlug[];
export default signal;
