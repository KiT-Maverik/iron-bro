import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/mcp/MC-004.md. Historical MC-004 is not a database key. */
const signal = {
    slug: 'mcp-excessive-agent-permissions',
    name: 'Excessive Agent Permissions',
    summary: 'Agents have access privileges beyond those needed for their tasks.',
    source: 'ai',
    category: SignalCategoryCode.SEC,
    areas: ['mcp', 'agent-workflows'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Agent tool executors, credentials or delegated identities have access to resource scopes, actions or tenants unrelated to authorized tasks. Prompt instructions or MCP metadata may be treated as a substitute for server-enforced privileges.',
    consequences:
        '- A mistaken or manipulated tool call can read, disclose or change resources outside the intended task scope.\n- Compromised delegated credentials have an unnecessarily large blast radius.',
    detection:
        '- Map each agent task to its necessary operations and resource scopes. Inspect effective permissions of executor identities, broker services and delegated credentials, not just prompt rules.\n- Trace any potentially excessive grant from a model-invocable tool to the downstream resource. Verify server-side per-tenant authorization and test a synthetic out-of-scope target using test principals.\n- Report only reachable excess access. An administrator credential inaccessible to the agent is not evidence of this signal; AI-004 separately addresses approval for a risky _authorized_ operation.\n\n**OWASP-specific code check:** Inspect _effective_ tool and credential permissions, not model instructions or untrusted `readOnlyHint`/`destructiveHint` metadata. Verify least-privilege rights at the downstream resource and per-tool argument/tenant boundary. MCP tool discovery scopes alone do not substitute for runtime authorization.',
    remediation:
        'Enforce the smallest effective rights using task-scoped grants, dedicated identities, resource-level authorization or brokered time-limited elevation. For consequential operations use risk-appropriate argument-bound policy or approval, not a mandatory popup for every privileged call. Retest allowed and denied paths.',
    exceptions:
        'Administrators and maintenance agents may need broad permissions for an explicitly authorized, auditable operation when narrower rights are unavailable or operationally impractical; this is a design trade-off, not automatically a vulnerability. Establish effective scope and which principals the model can actually invoke. Temporary elevation should be time-bound, tenant-scoped where possible, subject to appropriate policy/approval, and revoked after use. A privileged credential held outside the model-invocable execution path is not itself evidence that the agent has those rights; do not report merely because an administrator role exists.',
    supportingPublications: [
        'learn-microsoft-en-us-security-zero-trust-sfi-secure-agentic-systems',
        'developers-openai-api-docs-guides-agents-guardrails-approvals',
        'docs-aws-amazon-wellarchitected-latest-agentic-ai-lens-agentsec02-html',
        'source-owasp-mcp-security-cheat-sheet',
        'github-owasp-aisvs-blob-main-1-0-en-0x10-c09-orchestration-and-agentic-action-md',
        'github-owasp-aisvs-blob-main-1-0-en-0x10-c10-mcp-security-md',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'company-microsoft',
    'company-openai',
    'source-owasp-aisvs-1-0',
    'source-owasp-mcp-security-cheat-sheet',
] as const satisfies readonly SignalSetSlug[];
export default signal;
