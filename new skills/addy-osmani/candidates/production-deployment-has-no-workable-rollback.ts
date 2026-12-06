import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "production-deployment-has-no-workable-rollback",
  "name": "Production Deployment Has No Workable Rollback Path",
  "summary": "A release has no tested way to restore an acceptable service state if binaries, feature flags or persistent data changes fail in production.",
  "source": "ai",
  "category": "RLB",
  "areas": [
    "ci-cd",
    "infrastructure",
    "database"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "A proposed 'git revert' may not work when an older binary cannot read the new schema, records were destructively changed or a risky feature has no kill switch. The operational failure is an unverified recovery path, not absence of a particular deployment platform.",
  "consequences": "Elevated errors or latency may persist while responders improvise; a rushed rollback can corrupt data further or make clients incompatible.",
  "detection": "Inspect deployment artifacts, version compatibility, migration order, feature flags and incident instructions. Rehearse rollback or forward recovery with representative staging data; test old/new binary compatibility and post-recovery health. Exclude explicitly verified compensating procedures.",
  "recommendations": "Adopt expand-contract migrations, phased rollout, feature toggles or forward-only recovery as appropriate. Define failure triggers, owner and exact safe reversal sequence, then test it and verify data invariants.",
  "exceptions": "Some external actions cannot be undone, so a tested compensating or forward-fix plan is sufficient. Lightweight systems need proportionate recovery controls, not necessarily a full disaster recovery exercise.",
  "supportingPublications": [
    "addy-osmani-agent-skill-shipping-and-launch",
    "addy-osmani-agent-skill-deprecation-and-migration"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "addyosmani/agent-skills",
  "commit": "57d90c8b288b6d87787e6451f24af6e095ef4488",
  "sourcePaths": [
    "skills/shipping-and-launch/SKILL.md",
    "skills/deprecation-and-migration/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
