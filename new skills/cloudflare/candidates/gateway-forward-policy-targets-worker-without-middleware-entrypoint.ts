import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "gateway-forward-policy-targets-worker-without-middleware-entrypoint",
  "name": "Gateway Forward Policy Targets Worker Without Middleware Entrypoint",
  "summary": "A Gateway Forward policy is linked to a Worker that exports only a normal fetch handler rather than the named Gateway middleware RPC entrypoint.",
  "source": "ai",
  "category": "CRS",
  "areas": [
    "backend",
    "infrastructure"
  ],
  "architectureStyles": [
    "serverless"
  ],
  "languages": [],
  "frameworks": [],
  "runtimes": [
    "cloudflare-workers"
  ],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Gateway invokes its Forward Worker through a named GatewayMiddleware class extending WorkerEntrypoint and implementing the expected handle(request, context, next) contract. A default module fetch export by itself is not that entrypoint; testing the Worker as a public HTTP service does not prove Gateway can invoke it.",
  "consequences": "Traffic selected by a Forward policy may fail when Gateway attempts to invoke the missing RPC method. Filtering or transformation expected from that middleware will not execute as designed.",
  "detection": "Inspect the Worker exports and deployed Gateway policy binding, verify the class name and handle signature against the installed Gateway types and current Forward contract. Test a request actually matched by a scoped Gateway policy; distinguish the result from a direct HTTP call to fetch().",
  "remediation": "Export the required named middleware class extending the platform base and implement the handle contract with a Response result, preserving existing logic behind it. Update the binding/policy configuration as necessary. Type-check against the selected package and test one forwarded request and one bypassed request.",
  "exceptions": "Regular publicly addressed Workers, policies not using Forward and other Gateway integrations with different documented entrypoints are outside this signal.",
  "supportingPublications": [
    "cloudflare-skill-gateway-workers"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "cloudflare/skills",
  "commit": "47dfc2ce969bf62acf8bc231198ade4bb02712e0",
  "sourcePaths": [
    "skills/gateway-workers/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
