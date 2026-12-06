import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "integration-reports-success-while-steps-fail",
  "name": "Integration Reports Success While Steps Fail",
  "summary": "A workflow treats an HTTP 200 or overall succeeded state as proof of business completion while a required task failed or was skipped.",
  "source": "ai",
  "category": "RLB",
  "areas": [
    "backend",
    "data-pipelines"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [
    "google-application-integration"
  ],
  "agentEnvironments": [],
  "problem": "Application Integration can accept an execution request before work completes, and failure policies such as IGNORE/NONE can let an execution finish SUCCEEDED despite an earlier task failure. A skipped branch can also leave essential work undone.",
  "consequences": "Calling services can acknowledge customer actions or advance downstream workflows even though expected records, connector updates or side effects were never produced.",
  "detection": "Inspect trigger response, execution ID, detailed per-task states and error payloads for representative runs. Compare intended outcomes against tasks marked FAILED, FATAL or SKIPPED, and inspect retry/failure policies. Reuse of a requestId may return an old execution rather than start a new one; verify event identity.",
  "remediation": "Define business-level completion predicates for required tasks and treat failure/skip states according to their business semantics. Add explicit error propagation or compensating branches, surface incomplete results to callers, and verify behavior with injected connector failures and branch-condition tests.",
  "exceptions": "Optional best-effort steps can fail without invalidating a successful workflow if the contract explicitly allows it. A synchronous 200 may correctly mean accepted, not completed, when clients are designed to track the execution separately.",
  "supportingPublications": [
    "google-skills-application-integration-troubleshooting"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "google/skills",
  "commit": "7507b18716900c8487958108079091f1fd7d86c2",
  "sourcePaths": [
    "skills/cloud/application-integration-troubleshooting/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
