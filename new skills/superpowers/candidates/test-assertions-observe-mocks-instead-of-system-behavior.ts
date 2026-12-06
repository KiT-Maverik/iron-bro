import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "test-assertions-observe-mocks-instead-of-system-behavior",
  "name": "Test Assertions Observe Mocks Instead of System Behavior",
  "summary": "Tests pass by checking that a stub, mock element, or spy exists or was invoked, without proving the real component's externally observable contract.",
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
  "problem": "Replacing the subject with a stub and asserting that the stub is present or called tests the test harness. For example, asserting a rendered mock placeholder exists does not prove real navigation or accessibility behavior. A call-count assertion without a corresponding visible state, returned value, published event, persisted effect, or required collaborator protocol may miss a completely broken feature. Mocks are useful at true external boundaries, but the assertion must exercise real logic.",
  "consequences": "A missing output, incorrect state transition, wrong database write, or inaccessible user interface may ship while tests stay green. Tests also become brittle to internal refactors because they check implementation wiring instead of the product's contract.",
  "detection": "Inspect tests with mocked components, modules, and service methods. Identify the real behavior the test name claims. Trace which functions are actually real and which are replaced; compare the assertions with observable outputs or boundary effects. Where safe, make a mutation that disables the intended real behavior while leaving the mock configured. If the test remains green, record that concrete gap. Do not flag call assertions that directly represent the specified external protocol.",
  "remediation": "Restore the tested component where feasible; mock only network, clock, or costly/external operations. Assert rendered semantics, returned values, emitted data, durable effects, or precise boundary messages that express the requirement. Use a thin integration test when mock setup overwhelms the scenario. Verify the test fails with the intended behavior missing and passes with the correct implementation.",
  "exceptions": "A mock call is a valid observable when the contract itself is interaction with a collaborator (e.g., exact auditing event, payment command, or retry count). Isolated unit tests of command dispatch may reasonably assert method arguments, provided production dispatch logic remains real.",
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
