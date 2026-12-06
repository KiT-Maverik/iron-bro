import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "mocked-dependencies-hide-required-side-effects",
  "name": "Mocked Dependencies Hide Required Side Effects",
  "summary": "A test replaces a high-level dependency whose real side effects are prerequisites for the behavior under test, causing the test to exercise an impossible execution path.",
  "source": "ai",
  "category": "TST",
  "areas": [
    "tests",
    "backend",
    "agent-workflows"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Mocks placed above the intended isolation boundary may swallow state writes, registrations, cache invalidation, filesystem setup, or event emissions on which the downstream subject depends. A test can pass by manually preparing the downstream state, or fail for the wrong reason, while real integration takes a different path. This is not a blanket objection to mocking: it is the loss of a specific relied-upon side effect.",
  "consequences": "Integration regressions can remain undetected until runtime, including missing configuration, stale caches, unregistered tools, and incorrect persistence. Conversely, developers may change working production code to appease a failure introduced only by an overbroad mock.",
  "detection": "Map the observed behavior and all preceding side effects from production entry point to assertion. Read the actual implementation of the mocked method and enumerate its writes/emissions. Compare fixture state against what a real execution would produce. Remove or lower the mock in a targeted experiment, or exercise an integration scenario, to confirm that bypassed side effects are material. Report the exact dependency boundary and missing effect.",
  "remediation": "Keep the real code path responsible for required effects; substitute only the slow or external leaf (server process, external API, nondeterministic clock). If needed, use a real local database, in-memory adapter, or contract-faithful fake. Set up and tear down state explicitly, rerun the scenario through the same integration boundary, and check downstream observable outcomes.",
  "exceptions": "A high-level mock is appropriate when the behavior being tested does not depend on its internal effects, or when the test contract explicitly simulates the already-completed side effects. Isolated contract tests can use fakes if they model the required effects faithfully.",
  "supportingPublications": [
    "superpowers-skill-test-driven-development"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "obra/superpowers",
  "commit": "22f0b463e7a5e579904dd6211a520321035526f7",
  "sourcePaths": [
    "skills/test-driven-development/SKILL.md",
    "skills/test-driven-development/writing-good-tests.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
