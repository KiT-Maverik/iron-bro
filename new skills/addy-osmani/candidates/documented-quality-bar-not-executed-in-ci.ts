import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "documented-quality-bar-not-executed-in-ci",
  "name": "Repository Quality Constraints Are Not Enforced at Merge",
  "summary": "A repository declares mandatory tests, types, lint or security constraints but the merge workflow does not execute or require the advertised checks.",
  "source": "ai",
  "category": "EFC",
  "areas": [
    "ci-cd",
    "repository"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Policy documents and agent prompts can describe checks that are never invoked on relevant branches, are filtered out by workflow conditions, or have ignored exit codes. Unlike a regression from newly suppressed tests, this gate may never have existed.",
  "consequences": "Changes violating the stated standard can merge with green badges and reviewers mistakenly assume automation proved compliance.",
  "detection": "Map each mandatory rule to a concrete workflow command, event filter, branch condition and required status. Run a controlled failing fixture and check that the merge-relevant job fails; check shell error propagation and distinctions between fast draft and full production gates.",
  "recommendations": "Wire deterministic native checks into merge workflows, require status where needed and make checker failure fail closed. Validate both an intentionally bad fixture and a passing control case.",
  "exceptions": "Advisory measures may be intentionally human-reviewed; state who owns them. Reduced draft or development gates can be valid when the final integration branch enforces full checks.",
  "supportingPublications": [
    "addy-osmani-agent-skill-constraint-driven-development",
    "addy-osmani-agent-skill-ci-cd-and-automation"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "addyosmani/agent-skills",
  "commit": "57d90c8b288b6d87787e6451f24af6e095ef4488",
  "sourcePaths": [
    "skills/constraint-driven-development/SKILL.md",
    "skills/ci-cd-and-automation/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
