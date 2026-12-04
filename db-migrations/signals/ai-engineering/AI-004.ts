import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'high-impact-agent-actions-are-not-reviewed-against-exact-arguments',
    name: 'High-Impact Agent Actions Are Not Reviewed Against Exact Arguments',
    summary:
        'An agent can execute consequential side effects without risk-appropriate approval bound to the actual recipient, target and payload.',
    source: 'ai',
    category: SignalCategoryCode.SEC,
    areas: ['agent-workflows', 'api'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `A workflow allows model-selected destructive, external-sharing, financial or otherwise consequential tool calls to execute after a generic authorization, an unreviewed plan or approval of different parameters. It lacks an effective enforcement point immediately before the side effect.`,
    consequences: `- A changed tool argument can cause an action the user never authorized.
- A misleading prompt, wrong routing decision or replay can produce irreversible effects before anyone can intervene.`,
    detection: `- Inventory effectful tools and classify risk by reversibility, destination, permission scope and user impact; do not classify all writes equally.
- For high-impact actions, trace from proposed call to actual execution: who checks the target, recipient, payload and current identity, and is approval invalidated when arguments change?
- Test denial, expiry, missing approval and modified arguments; verify execution is blocked rather than simply logged.

**OWASP-specific code check:** Inspect the _actual_ effect, reversibility and recipient/payload values at approval time; check whether approval expires or is invalidated after a parameter change. An MCP tool's \`readOnlyHint\` is not a trusted risk classification. Risk-proportionate deterministic authorization may satisfy this without an interactive approval for every benign call.`,
    remediation: `- Enforce policy and, where warranted, human or independent approval immediately at the effectful tool boundary.
- Bind approval to the exact proposed operation, relevant arguments, identity and scope; fail closed on material change or expired approval.
- Keep low-risk read or reversible actions autonomous when proportional to the application's requirements.`,
    exceptions: `- Pre-authorized, tightly scoped, low-risk or reversible operations may not require interactive human review.
- Approval is only one possible safeguard; deterministic policy gates and sandboxed execution can provide suitable alternatives.`,
    supportingPublications: [
        'openai-agent-guardrails-approvals',
        'microsoft-foundry-agent-service-transparency-note',
        'docs-aws-amazon-wellarchitected-latest-agentic-ai-lens-agentsec02-html',
        'source-owasp-aisvs-1-0',
        'source-owasp-agentic-top-10-2026',
        'source-owasp-mcp-security-cheat-sheet',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'company-openai',
    'company-microsoft',
    'company-amazon-aws',
    'source-owasp-aisvs-1-0',
    'source-owasp-agentic-top-10-2026',
    'source-owasp-mcp-security-cheat-sheet',
] as const satisfies readonly SignalSetSlug[];
export default signal;
