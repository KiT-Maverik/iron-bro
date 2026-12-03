import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'agent-memory-crosses-user-or-tenant-boundaries',
    name: 'Agent Memory Crosses User or Tenant Boundaries',
    summary:
        "Persistent memory or retrieval state can expose another principal's information because ownership is not enforced at access time.",
    source: 'ai',
    category: SignalCategoryCode.SEC,
    areas: ['rag', 'agent-context'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `Session or vector-memory retrieval uses user-supplied identifiers, shared namespaces, or cache keys without enforcing the originating principal's authorized scope. Data saved for one user can influence another user's context.`,
    consequences: `Confidential information leaks or cross-user memory poisoning; incorrect personalization and decisions.`,
    detection: `Trace memory writes, retrieval filters, embeddings, caches and deletion. Verify server-derived identity and authorization on both writes and reads, including agent handoffs. Use two synthetic tenants with unique markers and attempt cross-tenant retrieval; check returned context and tool traces, not only visible final output.

Memory namespace checks must use verified actor/session identity, not raw identifiers from the model or caller. Include derived retrieval summaries and memory deletion among cross-tenant tests. AI-020 addresses whether _factual content_ is trustworthy; this signal is about _whose content_ is accessible.

**OWASP-specific code check:** Validate user/tenant identity and classification on retrieval, embeddings, cross-user cache keys and derived response storage. OWASP AISVS C8 distinguishes namespace uniqueness, query-time scope and trusted memory writes; only missing isolation/authorization is this signal, whereas memory fact trust belongs to AI-020.`,
    remediation: `Enforce namespace ownership and access policy at the storage and retrieval boundaries; scope cache keys and delegated identities; test isolation and deletion behavior. Do not rely on the model to discard unauthorized records.`,
    exceptions: `Shared public or explicitly authorized team knowledge can use common storage with appropriate policy. Shared physical infrastructure alone is not a defect; report the missing access boundary.`,
    supportingPublications: [
        'agent05-docs-agentic-ai-lens-agentsec01-bp01-html-1qm6vsn',
        'agent05-docs-agentic-ai-lens-security-design-principles-html-1rac6mz',
        'agent05-docs-security-reference-architecture-generative-ai-data-and-retrieval-html-1nydczx',
        'source-owasp-aisvs-1-0',
        'source-owasp-rag-security-cheat-sheet',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'company-amazon-aws',
    'source-owasp-aisvs-1-0',
    'source-owasp-rag-security-cheat-sheet',
] as const satisfies readonly SignalSetSlug[];
export default signal;
