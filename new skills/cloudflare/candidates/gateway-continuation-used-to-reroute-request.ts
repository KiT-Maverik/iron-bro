import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "gateway-continuation-used-to-reroute-request",
  "name": "Gateway Continuation Used to Reroute a Request",
  "summary": "Gateway middleware changes a request destination before calling next(), expecting Gateway to send the continued request to the new host.",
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
  "problem": "The Gateway next(request) continuation targets the original destination. Replacing the URL or host on the request does not reroute that continuation, and next() cannot implement retries, redirection or fan-out. A direct fetch to another destination is a different request and does not inherit the originating user's Gateway egress policies.",
  "consequences": "Requests may continue to the old destination despite policy code that appears to reroute them. Replacing next with fetch without checking egress and authentication requirements can inadvertently bypass controls expected for the original Gateway path.",
  "detection": "Find handle methods that rewrite request URLs or hosts and then call next, or call next multiple times. Trace the target expected by the application versus the actual forwarded destination in a scoped Gateway test. If fetch is used instead, review its independent policy and egress behavior.",
  "remediation": "Preserve next() for unchanged-destination continuation, or use explicit fetch for an intentional alternate target with reviewed authentication and egress controls. Limit continuation to at most one invocation. Verify destination, method, headers and final policy behavior in end-to-end Gateway tests.",
  "exceptions": "Changes to permitted request headers or body while preserving the original destination, and deliberately independent fetch subrequests with separately reviewed controls, are valid.",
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
