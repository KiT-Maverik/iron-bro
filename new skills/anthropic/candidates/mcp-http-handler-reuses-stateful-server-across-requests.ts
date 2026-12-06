import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Editorial candidate only: this file is not imported by the live catalog. */
const candidate = {
    slug: "mcp-http-handler-reuses-stateful-server-across-requests",
    name: "MCP HTTP Handler Reuses a Stateful Server Across Requests",
    summary: "An MCP HTTP handler requiring request-scoped server instances is wired to return a shared mutable McpServer, causing concurrent requests to contend over connection state.",
    source: "ai",
    category: "RLB",
    areas: [
      "mcp",
      "backend"
    ],
    architectureStyles: [],
    languages: ["typescript", "javascript"],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: ["@modelcontextprotocol/server"],
    agentEnvironments: [],
    problem: "Some MCP transport adapters expect a factory that creates a fresh server for each HTTP request, while allowing separate reusable API clients and pools. Returning one singleton server from that factory may pass sequential smoke tests yet fail under overlap because transport/session state is reused. This signal is scoped to adapters with this documented lifecycle contract.",
    consequences: "Concurrent callers may receive internal protocol errors, cross-request state collisions or intermittent failures not reproducible with single-user inspection. Fixing unrelated upstream API calls will not address the server lifecycle defect.",
    detection: "Locate the HTTP adapter registration and follow its server factory. Determine the installed SDK/adapter version and whether it requires a fresh server instance per request. Check whether a cached McpServer object is returned. Run two overlapping requests with different sessions and capture protocol errors; compare against a factory creating new instances.",
    recommendations: "Construct and register tools on a new McpServer inside the request factory, while sharing only transport-independent clients, connection pools and immutable configuration. Keep caller-specific auth bound to the request context. Add concurrency tests and recheck clean lifecycle/cleanup behavior.",
    exceptions: "A stdio one-connection server or an HTTP adapter explicitly designed for a managed singleton may correctly reuse an instance. Do not apply a version-specific lifecycle rule without inspecting the actual library contract.",
    supportingPublications: [
      "anthropic-mcp-builder",
      "anthropic-mcp-builder-typescript-v2",
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'anthropics/skills',
    commit: 'c82f95bc9d46711013adb11f692bcd915f559ce0',
    sourcePaths: [
      "skills/mcp-builder/reference/node_mcp_server_v2.md",
      "skills/mcp-builder/SKILL.md"
    ],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
