import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'mcp-tool-definitions-change-after-consent-without-trust-re-evaluation',
    name: 'MCP Tool Definitions Change After Consent Without Trust Re-Evaluation',
    summary:
        'A dynamic MCP client accepts materially changed tool schemas or effects under a previous authorization decision without detecting and evaluating the change.',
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
    problem: `An MCP host captures user or operator consent for a set of tools, but later replaces, adds, or mutates the tool definitions from a server without checking whether the new definition still satisfies the original trusted authorization. Tool names, schemas, readOnly/destructive hints, routes or side-effect metadata can change after approval and influence model tool choice or client approval behavior. The **code-level issue** is absent definition-change detection and authorization reconciliation, not a one-off malicious tool response.`,
    consequences: `- Previously accepted capabilities can silently acquire new arguments, effects, destinations or approval behavior.
- A compromised or changed server can exploit a stale trust decision even though initial installation appeared reviewed.`,
    detection: `- Inspect MCP discovery and \`tools/list\` refresh paths, \`list_changed\` handlers, approved tool snapshots, schema fingerprints and execution policy gates. Does the client associate a consent/policy decision with the relevant definition version?
- Test a synthetic tool update that changes \`inputSchema\`, effects, or security-relevant annotations while keeping the same tool name. Verify that authorization is re-evaluated before invocation under the updated definition.
- Distinguish a security-relevant contract change from a harmless display-text update. A content hash detects descriptor changes but cannot certify unchanged behavior behind an unchanged schema; check executable policy separately.`,
    remediation: `- Bind trusted capabilities to reviewed definition versions or a policy-enforced equivalent and compare full security-relevant descriptors when the server refreshes them.
- On material changes, suspend or restrict the affected capability pending authorization re-evaluation; preserve explicit user approval when the product requires it. Enforce least privilege and argument validation at call time regardless of metadata hints.`,
    exceptions: `- An entirely trusted deployment can authorize well-scoped compatible schema evolution using deterministic policy without asking a human about every cosmetic edit.
- Immutable, pinned tool sets with enforceable guarantees may already have sufficient change control. AI-012 addresses broad model/prompt/config release changes; this signal concerns **live MCP client trust decisions** tied to discovered tool definitions.`,
    supportingPublications: [
        'source-owasp-mcp-security-cheat-sheet',
        'source-owasp-aisvs-1-0',
        'source-owasp-agentic-top-10-2026',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'source-owasp-mcp-security-cheat-sheet',
    'source-owasp-aisvs-1-0',
    'source-owasp-agentic-top-10-2026',
] as const satisfies readonly SignalSetSlug[];
export default signal;
