import type { PublishedSignalSeed } from "../../../db-migrations/types.js";

const candidate = {
  "slug": "llm-evaluations-replace-model-with-deterministic-stub",
  "name": "LLM Evaluations Replace the Model with a Deterministic Stub",
  "summary": "An evaluation presented as measuring LLM application quality replaces the actual model with predefined output.",
  "source": "ai",
  "category": "TST",
  "areas": [
    "tests",
    "model-integration"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "Mocked LLM responses are useful for component tests but make an advertised end-to-end quality evaluation tautological: they bypass actual generation, prompt assembly behavior and variability.",
  "consequences": "Prompt and retrieval regressions can pass a mocked evaluation while failing in real operation.",
  "detection": "Examine evaluation entrypoints and model adapters. Verify whether real model calls and production-like context assembly occur for the reported quality scores; inspect traces and scored outputs. Separate deterministic unit tests from claimed end-to-end evaluation runs.",
  "recommendations": "Deterministic mocks remain useful for component and offline tests, but a separate real-model evaluation may be needed before claiming end-to-end LLM quality. Consider versioned datasets, actual model traces, production-like context assembly and independent expected outcomes to distinguish the two evidence levels.",
  "exceptions": "Offline CI, budget or confidentiality may justify fully mocked tests, provided they are not described as evidence of live model quality.",
  "supportingPublications": [
    "awesome-copilot-eval"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "github/awesome-copilot",
  "commit": "43a11657b19afaa96568f4736a14f80583b8f583",
  "sourcePaths": [
    "skills/eval-driven-dev/SKILL.md"
  ],
  "status": "integration-reviewed"
} as const;

export default candidate;
