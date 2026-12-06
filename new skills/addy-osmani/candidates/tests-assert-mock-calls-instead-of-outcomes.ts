import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "tests-assert-mock-calls-instead-of-outcomes",
  "name": "Tests Assert Mock Interactions Instead of Behavior",
  "summary": "Tests mostly assert internal mock calls while failing to check the observable state, return value or external effect they are supposed to protect.",
  "source": "ai",
  "category": "TST",
  "areas": [
    "tests"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "A suite may verify that one helper was called with an argument but not that the user receives the right output or the system persists the correct result. Internal implementation can change harmlessly while tests fail, or behavior can break while mocks still pass.",
  "consequences": "Refactors become unnecessarily expensive and regressions affecting users can slip through green tests. Mocked dependencies may conceal integration mismatches.",
  "detection": "Review a critical feature's contract alongside its tests. Look for call-count assertions without output/state assertions and mocks of essential domain logic. Where safe, deliberately alter returned behavior to see if the suite detects it. Distinguish genuine interaction contracts from incidental private calls.",
  "recommendations": "Test outputs, state transitions, persisted records and errors at an appropriate layer. Mock unstable external boundaries, not all collaborating logic, and include at least one contract-level test that catches a deliberate behavioral mutation.",
  "exceptions": "Correct invocation may itself be the contract for an adapter, telemetry sink or event dispatcher. Interaction assertions are useful there if they represent stable external behavior.",
  "supportingPublications": [
    "addy-osmani-agent-skill-test-driven-development",
    "addy-osmani-agent-skill-code-review-and-quality"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "addyosmani/agent-skills",
  "commit": "57d90c8b288b6d87787e6451f24af6e095ef4488",
  "sourcePaths": [
    "skills/test-driven-development/SKILL.md",
    "skills/code-review-and-quality/SKILL.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
