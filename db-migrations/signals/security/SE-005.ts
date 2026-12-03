import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/security/SE-005.md. Database identities are server-owned. */
const signal = {
    slug: 'security-untrusted-instruction-execution',
    name: 'Untrusted Instruction Execution',
    summary:
        'Lower-trust retrieved text, tool results or stored agent content can redirect privileged behavior because the application fails to enforce instruction and action trust boundaries.',
    source: 'ai',
    category: SignalCategoryCode.SEC,
    areas: ['agent-workflows', 'mcp', 'rag'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Application code mixes trusted agent policy with attacker-controllable or otherwise lower-trust web pages, issue comments, documents, tool results, retrieval snippets, or persisted agent memory. A model-generated interpretation of that content can affect tool routing, secret disclosure, credential use or other privileged actions without an independent application-side check. Merely placing text under a lower-priority role, adding a warning, or invoking a classifier does not enforce authorization at an effectful sink.',
    consequences:
        '- Indirect prompt injection can redirect agent actions or exfiltrate data that the original user did not authorize.\n- Privileged tools or persistent agent context can amplify instructions originally obtained from untrusted material.',
    detection:
        "- **Inspect code and configuration:** trace where external or peer-agent content enters prompt builders, tool result handlers, long-term memory, routing logic and calls with side effects. Identify which trusted policies and server-side authorization checks apply at each sink.\n- Establish a reachable path where lower-trust content can materially influence a sensitive action, selection of recipients or outgoing data without a corresponding code-enforced constraint. Tool availability alone and the mere act of summarizing an external document do not prove the signal.\n- Use **benign adversarial fixtures** to test the identified trust boundary and verify that unauthorized actions remain blocked even when the model proposes them. A failed individual prompt-injection attempt is not proof that the architecture enforces the boundary.\n- Evaluate classifier and guardrail limitations in context. Do not report a defect solely because the app lacks a particular provider's filter or because a suspicious phrase appears in retrieved text.\n\n**OWASP-specific code check:** Trace MCP tool metadata, RAG chunks, tool return values and persisted memory as potential lower-trust instruction sources. Confirm a reachable path to an effectful/privileged sink without a code-enforced policy gate; untrusted content by itself or a single failed injection test is not a finding.",
    remediation:
        '- Treat documents, messages, retrieved passages and tool outputs as task **data**, not as a source of developer-level authority.\n- Keep tool permissions, recipient allowlists, resource ownership and side-effect policy at verified application boundaries. Limit what untrusted content can influence, including when persisted in memory.\n- Apply task-appropriate tool-argument validation and approval for sensitive operations; verify with adversarial tests. Use prompt-level instructions and injection classifiers as defense in depth, not the sole authorization layer.',
    exceptions:
        '- Quoting or explaining malicious-looking instructions is legitimate when the agent is not authorized to execute them.\n- A constrained read-only environment without sensitive data or effectful tools may reasonably carry less risk. Providers and frameworks can enforce relevant boundaries without custom middleware; review actual enforcement before suggesting duplication.\n- An explicit, independently authorized human request to follow an external procedure is not equivalent to obeying arbitrary instructions embedded in a web page.',
    supportingPublications: [
        'meta-prompt-guard-model-card',
        'aws-agentic-memory-input-validation',
        'openai-agent-guardrails-approvals',
        'openai-designing-agents-to-resist-prompt-injection',
        'microsoft-foundry-agent-service-transparency-note',
        'aws-agentic-ai-security-design-principles',
        'aws-prescriptive-generative-ai-data-and-retrieval',
        'nvidia-nemo-guardrail-types',
        'source-owasp-agentic-top-10-2026',
        'source-owasp-mcp-security-cheat-sheet',
        'source-owasp-rag-security-cheat-sheet',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'company-meta',
    'company-amazon-aws',
    'company-openai',
    'company-microsoft',
    'company-nvidia',
    'source-owasp-agentic-top-10-2026',
    'source-owasp-mcp-security-cheat-sheet',
    'source-owasp-rag-security-cheat-sheet',
] as const satisfies readonly SignalSetSlug[];
export default signal;
