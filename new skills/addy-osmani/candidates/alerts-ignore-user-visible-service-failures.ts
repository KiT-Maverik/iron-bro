import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "alerts-ignore-user-visible-service-failures",
  "name": "Monitoring Alerts Miss User-Visible Service Failures",
  "summary": "Monitoring reports machine health but does not reliably alert operators when critical user journeys fail or become too slow.",
  "source": "ai",
  "category": "OBS",
  "areas": [
    "infrastructure",
    "backend"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "CPU, memory or instance uptime can remain normal while an endpoint emits errors, a queue backs up or checkout attempts fail. Without service-symptom signals or actionable thresholds, technical dashboards do not reveal operational impact.",
  "consequences": "Outages can persist until users complain, and responders may not know which service path is degraded. Excessive cause-only alerts can also bury meaningful incidents.",
  "detection": "Map critical operations to success rate, error rate, duration and backlog where relevant. Inspect instrumentation and alert queries, owners and response actions. Inject a safe user-visible failure in staging and check actual notification delivery. Do not require a particular vendor.",
  "recommendations": "Add a small set of symptom-based alerts with ownership, meaningful thresholds and runbook steps, tuned against real baselines. Verify they fire for a controlled incident and recover when service returns.",
  "exceptions": "Noncritical batch tools may reasonably use scheduled checks rather than paging. Prototype services may accept proportionate monitoring if the risk is understood and documented.",
  "supportingPublications": [
    "addy-osmani-agent-skill-observability-and-instrumentation",
    "addy-osmani-agent-skill-shipping-and-launch"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "addyosmani/agent-skills",
  "commit": "57d90c8b288b6d87787e6451f24af6e095ef4488",
  "sourcePaths": [
    "skills/observability-and-instrumentation/SKILL.md",
    "skills/shipping-and-launch/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
