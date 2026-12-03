import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/testing/TE-041.md; source ID TE-041. */
const signal = {
    slug: 'async-tests-rely-on-fixed-delays-instead-of-completion-signals',
    name: 'Async Tests Rely on Fixed Delays Instead of Completion Signals',
    summary:
        'Tests synchronize asynchronous work with predetermined sleeps that neither prove completion nor bound the actual waiting time.',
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
        'A test starts asynchronous work and then waits a fixed duration before asserting, assuming the work must have finished. A short fixed delay can lead to race-dependent false failures on slower runners; a long delay wastes time on every successful run. The issue is the absence of a reliable completion condition, not the existence of async APIs or timeouts.',
    consequences:
        '- CI results depend on runner scheduling, load and machine performance despite identical code.\n- Increasing the sleep to suppress flakes slows the entire suite without proving that the tested operation completed.\n- Real failures may be misdiagnosed as timing issues, and a timed-out test may conceal the original exception.',
    detection:
        'Inspect test code for sleeps, fixed timers or hard-coded `wait` delays between starting an operation and inspecting its result. Trace the actual event/state transition that signals completion and determine whether the test checks it or simply assumes it occurred after a chosen interval. Compare behavior under constrained or parallel execution and identify possible early assertion or unnecessary waiting. Confirm that elapsed time is not itself the contract under test. Distinguish TE-019 (retry/timeouts used as masking), TE-032 (unnecessary test runtime in general) and TE-028 (uncontrolled external time/environment). Prefer one finding for the concrete synchronization defect.',
    remediation:
        'Wait on a promise/future, callback, event, completed transaction, state condition or well-supported test-runner polling primitive, with a bounded timeout and useful diagnostics. Where possible, test separable business logic synchronously and retain focused async coordination tests. Use controlled clocks for time-based behavior rather than real sleeping. Verify negative paths, completion failures and cancellation conditions when contractually important.',
    exceptions:
        'A timing-specific acceptance or performance test may intentionally wait for a prescribed interval; bounded eventual-consistency probes may use polling/backoff. A small deliberate delay may be acceptable when no reliable event exists and the uncertainty is explicitly managed, but it does not become a correctness proof merely by being long.',
    supportingPublications: ['xunit-test-patterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['xunit-test-patterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
