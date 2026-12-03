import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'agent-generated-code-executes-without-an-appropriate-isolation-boundary',
    name: 'Agent-Generated Code Executes Without an Appropriate Isolation Boundary',
    summary:
        'Model-generated executable code can access host resources or credentials beyond its intended execution scope.',
    source: 'ai',
    category: SignalCategoryCode.SEC,
    areas: ['agent-workflows', 'infrastructure'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `An application deliberately permits an agent to generate and execute arbitrary or extensible code, but the execution environment shares sensitive host resources, broad network access, credentials or writable files. Restricting imports or filtering source text is assumed to provide sufficient isolation even when the executor can escape those restrictions.`,
    consequences: `A malicious or mistaken generated program can read unrelated data, modify host resources or consume excessive resources.`,
    detection: `Trace model output to its interpreter, shell or remote executor. Inspect runtime identity, filesystem mounts, network policy, credentials, resource limits and teardown. Use benign synthetic marker files and denied network destinations to test effective containment in an authorized test environment. Confirm an actual excess capability rather than flagging all code execution.

**OWASP-specific code check:** Follow generated code to its actual runtime sandbox, mounted secrets, filesystem permissions and outbound network capability. A model-produced snippet is not a defect unless execution with inappropriate access is reachable; standard containers or managed executors can already supply sufficient containment.`,
    remediation: `Choose an isolation boundary proportional to the threat model; expose only needed resources, broker privileged operations separately, and enforce resource limits and cleanup. Treat language restrictions as defense in depth, not a general-purpose security boundary.`,
    exceptions: `Trusted local development or a narrow declarative evaluator may not require a remote sandbox. Existing effective VM/container isolation may suffice; assess actual configuration. SE-003 covers executing externally contributed data when a declarative ingestion contract would suffice; this signal covers necessary model-generated code execution with insufficient containment.`,
    supportingPublications: [
        'agent05-huggingface-tutorials-secure-code-execution-sdi14b',
        'source-owasp-aisvs-1-0',
        'source-owasp-agentic-top-10-2026',
        'source-owasp-mcp-security-cheat-sheet',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'company-hugging-face',
    'source-owasp-aisvs-1-0',
    'source-owasp-agentic-top-10-2026',
    'source-owasp-mcp-security-cheat-sheet',
] as const satisfies readonly SignalSetSlug[];
export default signal;
