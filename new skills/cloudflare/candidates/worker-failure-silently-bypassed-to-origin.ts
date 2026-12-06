import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "worker-failure-silently-bypassed-to-origin",
  "name": "Worker Failure Silently Bypassed to Origin",
  "summary": "A Worker uses pass-through-on-exception in a route where application logic or security checks must not be bypassed on handler failure.",
  "source": "ai",
  "category": "SEC",
  "areas": [
    "backend",
    "api"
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
  "problem": "Calling ctx.passThroughOnException() allows an exception to fall back to the origin, which may return a successful response without executing required Worker authentication, transformations, access checks or auditing. This is a security or correctness defect only when the origin lacks equivalent enforcement and the fallback violates the route's intended fail-closed contract.",
  "consequences": "A failing Worker can appear healthy to clients while skipping mandatory controls; sensitive origin resources could become accessible, or responses may differ unexpectedly depending on Worker availability. Handler errors also become harder to diagnose.",
  "detection": "Search for passThroughOnException calls and trace the affected routes to origin behavior. Identify which checks run solely in the Worker and whether the origin independently enforces them. Induce a controlled handler error in a safe environment and observe status, origin behavior and logs. Do not report an explicitly approved availability fallback with equivalent origin safeguards.",
  "remediation": "Remove pass-through for routes requiring mandatory edge logic, catch predictable failures explicitly, return controlled errors and emit structured diagnostics. If availability fallback is a requirement, reproduce equivalent enforcement at the origin and test both normal and exception paths.",
  "exceptions": "Static-content delivery or an intentional fail-open fallback with documented risks and equivalent security controls at the origin may be appropriate.",
  "supportingPublications": [
    "cloudflare-skill-workers-best-practices"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "cloudflare/skills",
  "commit": "47dfc2ce969bf62acf8bc231198ade4bb02712e0",
  "sourcePaths": [
    "skills/workers-best-practices/SKILL.md",
    "skills/workers-best-practices/references/runtime-patterns.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
