import type { PublishedSignalSeed } from '../../../db-migrations/types.js';

const candidate = {
  "slug": "asynchronous-tests-synchronize-with-arbitrary-delays",
  "name": "Asynchronous Tests Synchronize with Arbitrary Delays",
  "summary": "An asynchronous test relies on fixed sleeps to allow an operation to finish instead of waiting for the specific event or state, producing load-dependent flakiness.",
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
  "problem": "A test starts background work, waits a guessed number of milliseconds, then asserts a result. Scheduler load, I/O, machine performance, or CI parallelism can exceed the delay; increasing it merely widens a race window. The issue is fixed time standing in for completion, not an actual timing contract such as debounce duration.",
  "consequences": "Intermittent test failures waste debugging time and encourage retries or disabling the test. Large sleeps also slow otherwise fast suites, and green runs on developer machines may hide races in production event handling.",
  "detection": "Search test cases for fixed sleeps such as time.sleep or setTimeout that are used as the criterion for async completion. Trace what the test actually waits for: a settled promise, event, state transition, file, or callback. Repeat the scenario under load or CI parallelism and confirm that readiness can arrive after the assumed delay. Do not classify a bounded condition-based polling loop as faulty merely because it sleeps between fresh state checks; also distinguish legitimate debounce, retry/backoff and timer-behavior assertions. Report only when elapsed time substitutes for actual readiness without a justified timing contract.",
  "recommendations": "Await the operation's promise or subscribe to an observable completion condition; for event-driven systems, use a bounded wait with descriptive timeout, fresh state reads, and appropriate polling interval. Test a failure/timeout path and rerun under parallel CI conditions. Preserve intentional virtual-clock or timing tests with documented duration.",
  "exceptions": "Timer tests for debounce, throttle, backoff or elapsed-time guarantees legitimately assert durations, preferably with fake/controlled clocks. A bounded polling loop that repeatedly inspects fresh state and fails descriptively on timeout is condition-based waiting even if it sleeps between checks; its sampling delay is not an arbitrary completion gate.",
  "supportingPublications": [
    "superpowers-skill-systematic-debugging"
  ],
  "reporter": null
} satisfies PublishedSignalSeed;

export const provenance = {
  "repository": "obra/superpowers",
  "commit": "22f0b463e7a5e579904dd6211a520321035526f7",
  "sourcePaths": [
    "skills/systematic-debugging/SKILL.md",
    "skills/systematic-debugging/condition-based-waiting.md"
  ],
  "status": "awaiting-editorial-review"
} as const;

export default candidate;
