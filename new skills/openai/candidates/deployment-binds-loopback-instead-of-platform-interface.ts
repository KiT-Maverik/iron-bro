import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  slug: "deployment-binds-loopback-instead-of-platform-interface",
  name: "Deployment Binds to Loopback Instead of Platform Interface",
  summary: "A deployed web service binds only to localhost or a fixed port rather than its platform-assigned public listener, so health checks and ingress cannot reach the app.",
  source: "ai",
  category: "RLB",
  areas: ["infrastructure","backend"],
  architectureStyles: [],
  languages: [],
  frameworks: [],
  runtimes: [],
  ecosystems: [],
  tools: [],
  agentEnvironments: [],
  problem: "In managed environments that route incoming traffic to a process listening on a supplied PORT and a reachable network interface, a service may hardcode 127.0.0.1 or a developer's fixed port. It can run locally and emit a 'listening' log yet be unreachable from the platform ingress, even if the deployment step reports success. Host/port requirements vary by runtime and platform; the signal applies only when the hosting contract requires an externally reachable listener.",
  consequences: "New releases fail readiness checks, return gateway errors, or enter restart loops. Teams may misdiagnose the failure as a network outage and redeploy repeatedly while the process itself never accepts the expected inbound traffic.",
  detection: "Inspect the entrypoint, server listen/bind configuration, container commands, platform environment variable mappings, and deployment logs. Compare the actual listener address/port to documented platform expectations. In staging, run the service with a nondefault PORT and probe its health endpoint through the platform ingress, not only from inside the container. Confirm missing env variables or dependency failures are not the actual cause.",
  recommendations: "Read the required platform-provided port from the environment, bind to the appropriate non-loopback interface (commonly 0.0.0.0 for a containerized server), and configure a meaningful health endpoint. Rebuild/redeploy in a safe environment, verify healthy ingress and expected logs, and check the configuration still supports local development without exposing unnecessary dev interfaces.",
  exceptions: "Local-only tools, sidecars, Unix-socket endpoints, reverse-proxy-terminated systems, and hosts that specifically require loopback binding are outside this signal. Some serverless deployments use handlers instead of listeners; follow that platform's runtime contract.",
  supportingPublications: ["openai-skill-render-deploy"],
  reporter: null,
} satisfies PublishedSignalSeed;

export const provenance = {
  repository: 'openai/skills',
  commit: '49f948faa9258a0c61caceaf225e179651397431',
  sourcePaths: ["skills/.curated/render-deploy/SKILL.md","skills/.curated/render-deploy/references/post-deploy-checks.md","skills/.curated/render-deploy/references/error-patterns.md"],
  status: 'awaiting-editorial-review',
} as const;

export default candidate;
