import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'agent-execution-paths-do-not-propagate-a-correlation-identity',
    name: 'Agent Execution Paths Do Not Propagate a Correlation Identity',
    summary:
        'Model calls, tool invocations and effects are logged without a common execution identifier, preventing reconstruction of consequential agent work.',
    source: 'ai',
    category: SignalCategoryCode.OBS,
    areas: ['agent-workflows', 'model-integration'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `The agent runner starts asynchronous calls or handoffs without propagating a stable run/operation correlation identity into tool adapters, policy checks and result logs. Separate log entries then cannot be connected deterministically to the originating request and side effect. An isolated missing log line is an operational incident; the review candidate is the **missing context-propagation/instrumentation contract in code**.`,
    consequences: `Incident investigation, cost attribution and detection of repeated failures become unreliable.`,
    detection: `- Inspect run-context types, trace propagation, queue/job metadata, tool wrappers and structured log emitters. Verify that a correlation identifier survives async calls, retries, handoffs and external effect boundaries.
- Trace a synthetic failed or partially completed run end to end using the fields actually emitted; determine whether a reviewer can identify the tool, effective configuration and result without guessing from timestamps.
- Scope the finding to systems whose auditability or troubleshooting requires that trace. The absence of a specific tracing vendor or raw prompt logs is not a signal.

- Provider publications distinguish an ordinary latency log from cross-service traces connecting model, tool and orchestration steps. Confirm an effective trace identity across the relevant boundaries before proposing more instrumentation.

**OWASP-specific code check:** For agentic RAG, correlate run identity, source document IDs, policy decision, model/tool versions and resulting side effects. OWASP's RAG guidance explicitly cautions against logging raw prompts, retrieved documents and tool arguments by default; preserve sensitive-data redaction and least-necessary trace fields.`,
    remediation: `- Propagate request/run and logical-operation identifiers through dispatch, async tasks and effectful tool calls; emit structured outcome events and relevant configuration/source versions.
- Redact sensitive data and control retention. Prefer minimum necessary metadata rather than recording full prompts or retrieved documents.`,
    exceptions: `- Simple local read-only assistants may need only basic correlated logs or no persistent tracing at all.
- Existing platform traces can satisfy the requirement without custom span instrumentation. Distinguish this from SE-004, which concerns unnecessary sensitive diagnostic data.`,
    supportingPublications: [
        'agent05-docs-agentic-ai-lens-agentsec05-html-2azwzl',
        'agent05-docs-agentic-ai-lens-design-principles-html-1syg6bw',
        'agent05-learn-guide-ai-agent-design-patterns-jdyu0e',
        'agent05-learn-sfi-observability-ai-systems-1ochr9y',
        'agent05-www-insights-observability-in-the-agentic-era-aj1s26',
        'agent05-cloud-developers-practitioners-from-vibe-checks-to-continuous-evaluation-engineering-reliable-ai-agents-v6qgjp',
        'source-owasp-aisvs-1-0',
        'source-owasp-rag-security-cheat-sheet',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'company-amazon-aws',
    'company-microsoft',
    'company-ibm',
    'company-google',
    'source-owasp-aisvs-1-0',
    'source-owasp-rag-security-cheat-sheet',
] as const satisfies readonly SignalSetSlug[];
export default signal;
