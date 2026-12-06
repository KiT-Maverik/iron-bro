import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

/** Draft editorial candidate; not a database registration. */
const candidate = {
    slug: "remote-mcp-server-accepts-unscoped-access-tokens",
    name: "Remote MCP Server Accepts Unscoped Access Tokens",
    summary: "A network-accessible MCP endpoint accepts a bearer token without verifying its intended audience, issuer and authorization for the requested resource.",
    source: "ai",
    category: "SEC",
    areas: ["mcp","api"],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: "A remote MCP server often acts on data belonging to many users or tenants. Merely finding an Authorization header, or checking a token signature without checking audience, issuer, expiration and resource-level scopes or roles, can let a token issued for a different service or account cross the MCP trust boundary. The relevant defect is the missing verification at the server's request and tool execution path, not the choice between OAuth and another properly authenticated transport. An absent authentication check or trust in a client-selected session/tenant ID is an even more direct case of missing requester identity verification at the same network MCP boundary.",
    consequences: "If an otherwise valid token for a different resource is accepted, callers may read or mutate another principal's data. A cross-tenant leak or unauthorized operation becomes possible when tool handlers also use an elevated shared service credential.",
    detection: "Trace the Streamable HTTP entry point, authentication middleware, token validator, identity-to-tenant mapping and at least one data-reading and one mutating tool. Check actual validation of issuer, audience, expiry and tool/resource permissions, and test a missing token, a token for another audience and an authenticated user from a different tenant. Verify decisions on the server, not solely in the client or a model prompt. Include unauthenticated calls and forged session identifiers in negative integration tests alongside foreign-audience tokens and cross-tenant requests.",
    recommendations: "Trusted MCP request validation should consider token issuer, audience, expiry and principal, with downstream resource-level authorization. Tenant-bound identity mapping, delegated access where appropriate and negative token-confusion tests can protect the boundary.",
    exceptions: "A strictly local stdio server that inherits the invoking user's operating-system permissions has a different trust boundary. A purpose-built public unauthenticated read-only endpoint may be acceptable when every exposed resource is intentionally public and is rate limited.",
    supportingPublications: [
    "microsoft-skill-mcp-builder",
    "awesome-copilot-mcpsrv"
],
    reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
    repository: 'microsoft/skills',
    commit: '47eb3888eb42aef074fcb617931bf6e5934e45d9',
    sourcePaths: [".github/skills/mcp-builder/SKILL.md",".github/skills/mcp-builder/reference/mcp_best_practices.md"],
    status: 'integration-reviewed',
} as const;

export default candidate;
