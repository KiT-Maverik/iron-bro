import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/testing/TE-039.md; source ID TE-039. */
const signal = {
    slug: 'required-indirect-effects-are-unverified',
    name: 'Required Indirect Effects Are Unverified',
    summary:
        "Tests verify a function's direct result but omit a required event, message, audit entry or other material side effect.",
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
        'An operation has a specified outward-facing effect on a collaborator or resource in addition to (or instead of) its direct return value, but the test suite verifies only the return status or in-memory state. A service may return success without publishing a required event, storing a record, generating an audit entry or requesting an outbound action. The missing check is a distinct contractual observation point, not a preference for interaction-based tests.',
    consequences:
        '- An operation can appear successful while a required downstream action never occurs or has the wrong content.\n- Regressions in logging, persistence, notification or event delivery may survive green unit tests.\n- Tests may exercise a stubbed collaborator but never assert what the SUT sent to it.',
    detection:
        'Start with a _specified_ side-effect contract, such as an outbound event, audit record, persistent state change or payment request. Trace the tests claiming to verify that operation. Could they still pass when the effect is absent, misaddressed or malformed? Check essential payload, recipient, occurrence and order only when each is contractually relevant. Inspect higher-level coverage before concluding that no test protects the effect.\n\nAn arbitrary internal mock call is not a requirement. Prefer TE-011 for overspecified incidental interactions, TE-030 if no outcome is checked, or LC-001 if production design prevents observing a required effect. Avoid reporting these for a single underlying issue.',
    remediation:
        "Select an observation point aligned with the obligation: spy/mock for a requested command, a real resource query for persisted state, or a contract/integration test for actual delivery. Assert the effect's stable semantics without coupling to private call choreography. Verify real adapter wiring separately when a double cannot establish that it works.",
    exceptions:
        'Some telemetry, debug logging and internal cache updates are incidental implementation choices and need no independent test. If an existing integration or end-to-end scenario already verifies the effect with adequate diagnostic precision, adding a duplicate unit-level interaction assertion may not improve protection.',
    supportingPublications: ['xunit-test-patterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['xunit-test-patterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
