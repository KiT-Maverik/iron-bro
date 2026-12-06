import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "agent-tool-egress-not-governed-by-authorization-policy",
  "name": "Agent Tool Egress Not Governed by Authorization Policy",
  "summary": "An agent can call downstream tools or external services through a route that bypasses identity-aware tool authorization or outbound guardrails.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "agent-workflows",
    "mcp"
  ],
  "architectureStyles": [
    "microservices"
  ],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [
    "mcp",
    "google-agent-gateway"
  ],
  "agentEnvironments": [],
  "problem": "Checking only requests entering an agent does not constrain actions it initiates. If MCP/tool egress is direct, or gateway policy authorizes all tool names and methods indiscriminately, prompt-influenced tool calls may reach resources beyond the intended permission set.",
  "consequences": "An adversarial prompt or compromised agent may invoke sensitive tools, exfiltrate accessible data, or make unauthorized state changes under the agent's service identity.",
  "detection": "Inventory tool endpoints, network routes, gateway ingress/egress policies and the identity used for each call. Verify permissions by tool name, read-only/mutating capability and service principal; test disallowed `tools/call` operations with the actual agent runtime and verify denial on both direct and governed routes. Do not treat a curl-only simulation as proof of runtime behavior.",
  "remediation": "Route relevant tool traffic through an enforceable egress authorization boundary and apply least-privilege, operation-aware policies. Restrict direct network access where feasible, protect service identity, and enforce approval for high-impact mutations. Verify allowed and forbidden tool calls end to end with runtime-context credentials and audit the decisions.",
  "exceptions": "A tightly scoped agent with no external tools, or a tool host that already performs equivalent identity-aware per-operation authorization, may not need a separate gateway. A generic egress proxy without actual policy enforcement is not a remediation.",
  "supportingPublications": [
    "google-skill-agentsecurity"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "google/skills",
  "commit": "7507b18716900c8487958108079091f1fd7d86c2",
  "sourcePaths": [
    "skills/cloud/google-cloud-solution-multi-agent-security/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
