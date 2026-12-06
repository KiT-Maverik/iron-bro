import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Draft editorial candidate; not a database registration. */
const candidate = {
    slug: "remote-mcp-server-accepts-unscoped-access-tokens",
    name: "Remote MCP Server Accepts Unscoped Access Tokens",
    summary: "A network-accessible MCP endpoint accepts a bearer token without verifying its intended audience, issuer and authorization for the requested resource.",
    source: "ai",
    category: "SEC",
    areas: ["mcp","api"],
    architectureStyles: ["microservices"],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "A remote MCP server often acts on data belonging to many users or tenants. Merely finding an Authorization header, or checking a token signature without checking audience, issuer, expiration and resource-level scopes or roles, can let a token issued for a different service or account cross the MCP trust boundary. The relevant defect is the missing verification at the server's request and tool execution path, not the choice between OAuth and another properly authenticated transport.",
    consequences: "If an otherwise valid token for a different resource is accepted, callers may read or mutate another principal's data. A cross-tenant leak or unauthorized operation becomes possible when tool handlers also use an elevated shared service credential.",
    detection: "Trace the Streamable HTTP entry point, authentication middleware, token validator, identity-to-tenant mapping and at least one data-reading and one mutating tool. Check actual validation of issuer, audience, expiry and tool/resource permissions, and test a missing token, a token for another audience and an authenticated user from a different tenant. Verify decisions on the server, not solely in the client or a model prompt.",
    remediation: "Validate access tokens and authorization at the MCP endpoint and again where resource-specific scopes are needed; resolve tenant/user identity from verified claims and enforce it in downstream queries. Use OBO when operations must retain user permissions. Add positive and negative integration tests for cross-tenant access and token confusion, keeping informative but nonrevealing errors.",
    exceptions: "A strictly local stdio server that inherits the invoking user's operating-system permissions has a different trust boundary. A purpose-built public unauthenticated read-only endpoint may be acceptable when every exposed resource is intentionally public and is rate limited.",
    supportingPublications: ["microsoft-skill-mcp-builder"],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'microsoft/skills',
    commit: '47eb3888eb42aef074fcb617931bf6e5934e45d9',
    sourcePaths: [".github/skills/mcp-builder/SKILL.md",".github/skills/mcp-builder/reference/mcp_best_practices.md"],
    status: 'awaiting-editorial-review',
} as const;

export default candidate;
