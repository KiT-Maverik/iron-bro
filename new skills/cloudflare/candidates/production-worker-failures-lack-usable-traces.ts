import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "production-worker-failures-lack-usable-traces",
  "name": "Production Worker Failures Lack Usable Traces",
  "summary": "A production Worker lacks the logging and request traces needed to attribute recurring failures or latency to a specific deployed operation.",
  "source": "ai",
  "category": "OBS",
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
  "problem": "Runtime observability is disabled, disabled by a deployment override, or sampled/structured so poorly that relevant failures and dependency latency cannot be correlated with requests. Enabling top-level observability does not necessarily enable traces. The problem requires an actual support or reliability objective; logging every request in a low-risk throwaway prototype is not universally required.",
  "consequences": "Operators may be unable to distinguish Worker exceptions from upstream faults, spot failing dependencies or assess the effect of a deployment. Incident resolution can require invasive reproduction while customer-visible errors persist.",
  "detection": "Inspect the effective environment-specific Worker observability configuration, especially logs and traces settings, sampling, and structured error fields. Examine a representative failed request in the intended log/trace sink and confirm it carries safe correlation context without secrets. Compare retention and sampling against the workload's incident/debugging requirements.",
  "remediation": "Enable appropriate Workers Logs and traces in production configuration, choose sampling and retention consistent with cost/privacy needs, and emit structured errors with request-safe identifiers. Verify that a staged failing request appears in the sink with useful dependency and version context, and that sensitive headers or tokens are not recorded.",
  "exceptions": "Short-lived nonproduction demos, centrally instrumented alternatives providing equivalent diagnostics, and high-sensitivity workloads that intentionally restrict tracing may be exceptions when failure diagnosis is still addressed.",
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
    "skills/workers-best-practices/references/configuration.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
