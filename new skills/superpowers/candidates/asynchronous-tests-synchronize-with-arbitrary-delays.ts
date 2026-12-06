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
  "detection": "Search tests for sleep, time.sleep, setTimeout delays, timer-based polling, and retry loops near asynchronous assertions. Identify the event, file, state transition, or promise that actually determines readiness. Re-run the test under load/parallel execution and check whether failures depend on scheduling. Distinguish genuine timing assertions (debounce, backoff, animation frames) from readiness guesses; report only the latter.",
  "remediation": "Await the operation's promise or subscribe to an observable completion condition; for event-driven systems, use a bounded wait with descriptive timeout, fresh state reads, and appropriate polling interval. Test a failure/timeout path and rerun under parallel CI conditions. Preserve intentional virtual-clock or timing tests with documented duration.",
  "exceptions": "Fixed waits can be appropriate when the elapsed time itself is the behavior under test and the timing source is controlled, especially with fake timers. Short delays used solely to yield in a deterministic scheduler may be acceptable when separately proven necessary and stable.",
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
