import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Editorial candidate only: this file is not imported by the live catalog. */
const candidate = {
    slug: "mcp-tool-forwards-unvalidated-external-arguments",
    name: "MCP Tool Forwards Unvalidated External Arguments",
    summary: "An MCP handler passes agent-controlled paths, URLs, identifiers or commands into privileged operations without validating their shape, bounds or authorization against the caller.",
    source: "ai",
    category: "SEC",
    areas: [
      "mcp",
      "api"
    ],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "Schema-based argument validation can reject malformed types, but it does not by itself establish that a caller may access a target or that a filesystem path, outbound URL or shell argument is safe. An MCP tool often bridges a model's generated inputs to higher-privilege processes or remote APIs; an unchecked boundary can turn ordinary tool arguments into an injection or data-access route.",
    consequences: "Depending on tool privileges, hostile or erroneous arguments can cause path traversal, command injection, SSRF, unauthorized mutations or leakage of privileged data. Merely having a Zod/Pydantic schema is not sufficient if the relevant security invariant is absent.",
    detection: "Identify tool entry points that reach filesystem, network, subprocess or account-specific resources. Trace each agent-supplied argument through validation, canonicalization and permission checks. In an isolated environment, try boundary inputs: parent-directory escapes, unexpected URL schemes/hosts, oversize values, foreign account IDs and shell metacharacters; verify rejection occurs before the privileged action.",
    recommendations: "Validate types, lengths, allowed values, normalized paths and URL destinations at the server boundary. Parameterize subprocess/API calls; enforce ownership/scopes using trusted identity rather than caller-provided IDs. Reject unauthorized operations with a safe, actionable error, and add negative tests for each exposed boundary.",
    exceptions: "A deliberately general-purpose shell or fetch tool may accept broad inputs in a sandbox with explicitly defined user-granted privileges. Such permission is a compensating control, not a reason to assume an untrusted public endpoint is safe.",
    supportingPublications: [
      "anthropic-mcp-builder",
      "anthropic-mcp-builder-best-practices",
      "anthropic-mcp-builder-typescript-v2",
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'anthropics/skills',
    commit: 'c82f95bc9d46711013adb11f692bcd915f559ce0',
    sourcePaths: [
      "skills/mcp-builder/reference/mcp_best_practices.md",
      "skills/mcp-builder/reference/node_mcp_server_v2.md"
    ],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
