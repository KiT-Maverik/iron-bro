import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/mcp/MC-001.md. Historical MC-001 is not a database key. */
const signal = {
    slug: "mcp-missing-agent-tooling-integration",
    name: "Missing Agent Tooling Integration",
    summary: "Recurring agent operations lack suitable structured tooling or rely on unnecessarily inefficient workarounds.",
    source: "human",
    category: SignalCategoryCode.AIE,
    areas: ["mcp","agent-workflows"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "Recurring agent operations use unnecessarily indirect, repetitive or error-prone workflows where a suitable structured integration could materially improve execution.",
    consequences: "- Agents may incur avoidable tool calls, reasoning effort, execution time and errors.",
    detection: "Identify the project's stack and concrete recurring agent operations. Inspect relevant project configuration, documented workflows and, where accessible, the actual agent environment for structured integrations. Missing MCP configuration files, such as .mcp.json, may prompt investigation but do not establish absence of MCP access: integrations may be configured globally or at the client level. Establish the practical gap, or explicitly report that availability could not be verified. Do not infer a deficiency solely from a missing file.",
    remediation: "Explain the recurring operations, existing workflow and potential benefit of evaluating structured integrations such as MCP. Invite the user to assess whether the gap merits attention rather than prescribing a specific server or requiring MCP adoption. Consider existing CLI tools, scripts and other effective integrations.",
    exceptions: "Global integrations, native tools and efficient CLI workflows may already satisfy the need. A project with no relevant recurring operations need not configure MCP.",
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
