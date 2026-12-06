import type { PublishedSignalSeed } from "../../../db-migrations/types.js";

const candidate = {
  "slug": "behavior-changes-lack-targeted-regression-assertions",
  "name": "Behavior Changes Lack Targeted Regression Assertions",
  "summary": "Tests touch changed code but never assert the behavior or failure condition that the change is meant to preserve.",
  "source": "ai",
  "category": "TST",
  "areas": [
    "tests",
    "repository"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Line coverage can be green when assertions only check a mock invocation or component render. A missing output or security-boundary assertion means the test will not fail for a plausible regression.",
  "consequences": "Behavior can silently regress while CI remains green, particularly in error handling, authorization and serialized contracts.",
  "detection": "Derive expected behavior from the PR or contract, follow the exact changed path through tests, and identify assertions proving the relevant observable output. Demonstrate a harmless mutation the current test fails to catch. Do not require end-to-end tests where focused tests prove the contract.",
  "recommendations": "A focused behavioral assertion or contract test can exercise the changed input/output or negative security boundary rather than merely the path's execution. Choose the smallest effective test level and consider a controlled mutation showing that the test detects the intended failure.",
  "exceptions": "Low-risk internal refactors or invariants already proved by reliable generated/contract tests may not warrant another redundant test.",
  "supportingPublications": [
    "awesome-copilot-test"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "github/awesome-copilot",
  "commit": "43a11657b19afaa96568f4736a14f80583b8f583",
  "sourcePaths": [
    "skills/test-gap-audit/SKILL.md"
  ],
  "status": "integration-reviewed"
} as const;

export default candidate;
