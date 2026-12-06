import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "test-expected-values-recomputed-from-production-logic",
  "name": "Test Expected Values Recomputed from Production Logic",
  "summary": "A test derives its expected result using the same implementation, helper, or algorithm as the system under test, so the same defect can make both sides agree.",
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
  "problem": "An assertion that calls the production formatter, query builder, calculator, serializer, or shared implementation helper to compute its oracle is circular. A wrong calculation can propagate into both actual and expected values. This is especially dangerous for table-driven tests with generated expected rows and snapshot factories that invoke the unit under test. The mere presence of shared setup utilities does not make an oracle circular; the problem is reuse of the behavior being verified.",
  "consequences": "If the shared logic changes incorrectly, tests may remain green while users receive malformed queries, wrong totals, or broken serialized data. Later refactors can strengthen false confidence because coverage reports count the test even though it does not distinguish correct from incorrect results.",
  "detection": "Select tests for nontrivial transformations or branches. Trace every expected value backward: literals, independent fixtures, external contract examples, and separately hand-calculated examples are valid; production calls or a common helper implementing the same computation are suspect. Deliberately consider one realistic mutation (wrong branch, operator, boundary, output field) and determine whether the assertion would fail. Confirm by a controlled local mutation where safe, restoring it afterward. Report only assertions whose oracle changes in lockstep with the defect.",
  "remediation": "Replace circular expectations with independently derived literal examples, boundary tables, authoritative specification examples, or independently implemented checks. Include a case that would fail under the suspected wrong transformation. Run the focused test and relevant suite; optionally mutation-test the previously unobservable fault. Keep unrelated fixtures and valid property-based invariants intact.",
  "exceptions": "Property-based tests comparing independently implemented algorithms, metamorphic properties with independent expected relationships, and snapshot tests with independently reviewed golden data can be legitimate. A shared fixture builder is fine when it merely constructs input and does not calculate the asserted outcome.",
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
