import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/mcp/MC-001.md. Historical MC-001 is not a database key. */
const signal = {
    slug: 'mcp-missing-agent-tooling-integration',
    name: 'Missing Agent Tooling Integration',
    summary:
        'Recurring agent operations lack suitable structured tooling or rely on unnecessarily inefficient workarounds.',
    source: 'human',
    category: SignalCategoryCode.AIE,
    areas: ['mcp', 'agent-workflows'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Recurring agent operations use unnecessarily indirect, repetitive or error-prone workflows where a suitable structured integration could materially improve execution.',
    consequences:
        'When the same repository operation repeatedly requires manual scraping, fragile UI steps or copy/paste hand-offs, agents may spend extra calls discovering interfaces, re-entering arguments and reconciling responses. Those indirections can increase elapsed review time and the chance of acting on stale or incomplete state. The impact is contextual: a rarely used task with an adequate CLI does not establish a material integration gap.',
    detection:
        "Identify the project's stack and concrete recurring agent operations. Inspect relevant project configuration, documented workflows and, where accessible, the actual agent environment for structured integrations. Missing MCP configuration files, such as .mcp.json, may prompt investigation but do not establish absence of MCP access: integrations may be configured globally or at the client level. Establish the practical gap, or explicitly report that availability could not be verified. Do not infer a deficiency solely from a missing file.",
    remediation:
        "Inventory specific recurring tasks and the currently available agent-facing operations before proposing an integration. For a measurable gap, compare native tools, a documented deterministic script, a conventional CLI and a scoped MCP connector on reliability, permission boundaries, setup/maintenance cost and number of failure-prone steps. Prefer the least complex option that exposes structured inputs, predictable error handling and constrained access. Verify a small representative end-to-end operation with the user's approval, including fallback when the connector is unavailable; never infer that an MCP server must be installed solely because one is not configured in repository files.",
    exceptions:
        'Global integrations, native tools and efficient CLI workflows may already satisfy the need. A project with no relevant recurring operations need not configure MCP.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
