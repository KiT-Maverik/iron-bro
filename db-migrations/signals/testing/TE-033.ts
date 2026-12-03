import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/testing/TE-033.md; source ID TE-033. */
const signal = {
    slug: 'persistent-fixture-cleanup-is-not-failure-safe',
    name: 'Persistent Fixture Cleanup Is Not Failure-Safe',
    summary:
        'A test creates persistent resources but cleanup is skipped after an assertion or setup failure, or stops at the first cleanup error.',
    source: 'ai',
    category: SignalCategoryCode.TST,
    areas: ['tests'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A test creates database rows, files, external entities or other persistent state, but its cleanup path is not guaranteed to execute after a failing assertion, an exception during exercise, or a partially completed setup. Cleanup may also abort on its first failure, leaving other test-owned resources behind. The smell concerns the _lifecycle implementation_ rather than merely observing that two tests interfere.',
    consequences:
        '- Leftover state can cause identifier collisions, nondeterministic failures, resource leaks and misleading subsequent tests.\n- A cleanup exception can obscure the original failure and prevent other resources from being released.\n- Repeated runs can accumulate stale records and slow the suite.',
    detection:
        "For each test-owned **persistent resource** (database row, file, socket, external entity, background process), trace creation, partial setup, exercise, assertion failure and teardown. Determine whether cleanup executes when setup or a test fails, and whether failure to release one resource prevents attempts for all others. A simple cleanup call placed after assertions is not failure-safe; some runner teardown hooks are skipped when setup itself throws.\n\nChapter 22's Automated Teardown registers each resource as it is acquired. Confirm that cleanup failure is visible without masking the original assertion failure. Distinguish **TE-044** when a rollback runs but does not enclose the SUT's independently committed writes, TE-034 when cleanup affects resources outside the sandbox, and TE-020 for inter-test interference caused by state outside this teardown path. A guaranteed disposable test sandbox may already provide the same safety without per-test deletion.",
    remediation:
        'Tie cleanup ownership to resource creation; use a reliable framework lifecycle hook, `finally`, disposable scope or cleanup registry that covers _partial setup_ and attempts all releases. Preserve both the primary test failure and any cleanup errors. Use transactional rollback or end-of-run sandbox destruction when their actual boundaries cover the resources. Do not add per-test deletion for immutable data or reliably destroyed local-only fixtures.',
    exceptions:
        'Read-only immutable shared data, local garbage-collected objects and test sandboxes reliably destroyed by their runner need no per-test deletion. An intentionally retained diagnostic artifact can be appropriate if the suite isolates it and documents retention.',
    supportingPublications: ['xunit-test-patterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['xunit-test-patterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
