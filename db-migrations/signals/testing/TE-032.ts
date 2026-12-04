import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/testing/TE-032.md; source ID TE-032. */
const signal = {
    slug: 'disproportionately-slow-focused-tests',
    name: 'Disproportionately Slow Focused Tests',
    summary:
        'Tests intended for frequent local feedback perform unnecessary expensive I/O, setup or broad integration work relative to their asserted behavior.',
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
        'A unit or focused regression test pays for database startup, network access, lengthy fixture initialization, UI navigation or other expensive dependencies despite asserting only behavior that could be tested at a narrower reliable boundary.',
    consequences:
        '- Developers and agents delay running tests, increasing time between a defect and its detection.\n- The test suite consumes CI capacity without proportional regression protection.\n- Slow shared infrastructure can also increase nondeterministic failures.',
    detection:
        "Measure focused-test execution time by fixture setup/teardown, external I/O, synchronization and actual SUT work. Identify which dominant costs are unnecessary for the assertion's contract and intended test tier. Inspect unused General Fixtures, repeated expensive setup and broad UI or database entry points for local logic checks.\n\nA slow test is not necessarily defective: real persistence, migration or end-to-end guarantees may require expensive infrastructure. Prefer TE-041 for fixed synchronization sleeps and TE-004 if the real problem is inability to select a focused suite. Check whether a performance fix would compromise fixture isolation (TE-020).",
    remediation:
        'Remove unnecessary setup and narrow the test to the relevant stable boundary while retaining the behavior under test. Substitute only dependencies outside that boundary; keep representative integration checks for actual UI, persistence and network contracts. Reuse immutable or runner-owned fixtures where safe, not mutable global state merely for speed. Re-measure runtime and verify assurance and isolation are preserved.',
    exceptions:
        'Integration, performance, end-to-end and migration tests legitimately pay for expensive real infrastructure. A slow test is not necessarily a defect if the duration is justified by the unique contract it verifies.',
    supportingPublications: ['xunit-test-patterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['xunit-test-patterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
