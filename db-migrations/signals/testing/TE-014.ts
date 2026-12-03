import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/testing/TE-014.md; original ID TE-014. */
const signal = {
    slug: 'inefficient-user-interaction-simulation',
    name: 'Inefficient User Interaction Simulation',
    summary: 'Tests perform unnecessary step-by-step UI input when direct entry would test the same contract.',
    source: 'human',
    category: SignalCategoryCode.TST,
    areas: ['tests', 'frontend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A UI test laboriously simulates many individual keystrokes or pointer movements while the contract under test depends only on the settled input value or final element state. The test conflates incidental user-gesture mechanics with the validation behavior it intends to protect, for example entering a long password character by character before checking an ordinary submit-time validation rule.',
    consequences:
        'Long input sequences amplify browser event overhead and test runtime without providing additional assertions. Timing-sensitive event replay can introduce flakiness and distract diagnosis from the actual validation or submission contract. Repeated unnecessarily detailed setup becomes expensive across a large suite.',
    detection:
        'Inspect UI-test code using repeated press, type or keyDown operations, long per-character loops and artificial delays. Identify the exact assertion and the application behavior it protects. Determine whether the contract is final value/state, live keystroke processing, composition, paste protection, input masks, debouncing, focus or keyboard accessibility. Compare a direct `fill`/set-value path with the stepwise sequence and verify that both reach the same application state before assertions; do not replace event simulation when the tested behavior specifically depends on intermediate input or event order. Confirm a performance/reliability finding only if the lengthy replay adds no distinct coverage and imposes measurable or recurrent cost.',
    remediation:
        "Use the test framework's direct field-fill or fixture/setup API for tests concerned with final values, and retain separate focused gesture-level tests for keyboard semantics, masks, paste, debounce and accessibility. Assert the same user-visible validation outcome after the replacement; where actual key events are necessary, use targeted realistic sequences rather than an unnecessarily long generic replay. Compare runtime and stability in CI and preserve important focus/blur/submit events if they trigger the real contract.",
    exceptions:
        'Incremental typing is justified when testing keyboard listeners, real-time formatting, IME composition, mobile input, debounced validation, key-repeat, input method accessibility or client behavior that differs between typing and paste. End-to-end journeys may intentionally exercise a few realistic gestures. Speed alone does not justify removing behavior-critical event simulation.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
