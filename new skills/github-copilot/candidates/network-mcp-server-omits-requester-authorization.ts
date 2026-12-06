import type { PublishedSignalSeed } from "../../../db-migrations/types.js";

const candidate = {
  "slug": "network-mcp-server-omits-requester-authorization",
  "name": "Network MCP Server Omits Requester Authorization",
  "summary": "A network-exposed MCP server accepts tool invocations without reliable requester identity and resource authorization.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "mcp",
    "backend",
    "api"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "A remote client may present an arbitrary tenant or session identifier, while the MCP server executes with a stronger backend identity. If session IDs or client-supplied fields substitute for authorization, external callers may access other resources.",
  "consequences": "Unauthorized access or mutation can occur through exposed tools; impact depends on reachable endpoints and granted service permissions.",
  "detection": "First classify local stdio versus network transport and confirm real reachability. Trace authentication middleware, session binding and each sensitive tool handler. Safely test unauthenticated and cross-tenant calls. Do not apply network-server requirements to local-only stdio tools.",
  "remediation": "Authenticate clients at a trusted boundary, tie sessions to principals, authorize each resource and action and validate arguments. Add integration tests for missing credentials, expired sessions and cross-tenant requests.",
  "exceptions": "Public read-only endpoints or identity-aware gateways with tested authorization can satisfy the requirement without duplicate application middleware.",
  "supportingPublications": [
    "awesome-copilot-mcpsrv"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "github/awesome-copilot",
  "commit": "43a11657b19afaa96568f4736a14f80583b8f583",
  "sourcePaths": [
    "skills/mcp-implementation-security-review/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
