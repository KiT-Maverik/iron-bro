import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "test-fixtures-omit-contract-required-fields",
  "name": "Test Fixtures Omit Contract-Required Fields",
  "summary": "Handcrafted response objects or mocks omit required real-world fields, letting tests validate flows that cannot occur with the true dependency contract.",
  "source": "ai",
  "category": "TST",
  "areas": [
    "tests",
    "api"
  ],
  "architectureStyles": [],
  "languages": [],
  "frameworks": [],
  "runtimes": [],
  "ecosystems": [],
  "tools": [],
  "agentEnvironments": [],
  "problem": "A partial fake response models only properties currently read by a test and hides mandatory, optional-with-meaning, nested, or error-envelope fields that actual consumers inspect. In typed code, broad casts such as 'as any' may conceal the mismatch. When the real API/schema evolves, incomplete fixtures create misleading green paths or runtime undefined failures.",
  "consequences": "Downstream consumers may crash or misclassify responses, while tests continue to pass because fixtures are unrealistically small. Engineers may spend time debugging production integration errors invisible to mocked unit tests.",
  "detection": "Find custom response fixtures, stubs, and unsafe type assertions in tests. Compare their shape to current generated contracts, schema validators, and representative actual payloads, including error, empty, and pagination cases. Follow every consumer's property reads to see if omitted fields could affect behavior; reproduce at the real boundary where practical. Report concrete missing or wrongly typed contract fields, not simply that a fixture is partial.",
  "recommendations": "Schema-validated fixture builders or representative complete response variants can make a test boundary more faithful to real dependencies. Limited projections are legitimate where the consumer's contract is intentionally narrower; balance fixture realism with readability, and assess whether boundary-level tests are needed for nullable, error and pagination behavior.",
  "exceptions": "A deliberately narrow unit interface with an explicitly narrower type may use partial data; consumers guaranteed to see only that projection do not need full upstream responses. Minimal fixture objects are fine when the contract itself is minimal.",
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
