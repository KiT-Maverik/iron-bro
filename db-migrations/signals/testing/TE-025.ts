import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/testing/TE-025.md; source ID TE-025. */
const signal = {
    slug: 'ambiguous-test-failure-diagnostics',
    name: 'Ambiguous Test Failure Diagnostics',
    summary: 'A failing test does not identify which expectation failed or which observed value violated the contract.',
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
        'Multiple indistinguishable assertions, opaque helpers or generic failure messages make a failed automated test difficult to trace to a specific violated expectation. The failure may report only a test name or an assertion line with no meaningful business context.',
    consequences:
        '- Maintainers and agents must reproduce or debug failures to determine the broken guarantee.\n- Large suites have longer diagnosis cycles and may hide independent regressions behind one generic failure.',
    detection:
        'Inspect tests with several assertions, parameterized cases or custom verification helpers. Trigger a representative failure and inspect the actual runner output: does it identify the case/input, violated guarantee and significant expected/actual difference? Trace through wrappers because they may discard useful matcher diagnostics.\n\nConfirm an actual information gap. Multiple assertions are not themselves a defect if descriptions and framework diffs make failures unambiguous. If unrelated behaviors are combined in one test, prefer TE-002 for excessive scope.',
    remediation:
        'Give independently meaningful cases identifiable names or parameterized case IDs. Preserve expected/actual values and relevant domain fields in custom assertion failures; choose informative matchers or add messages only when built-in output is insufficient. Split unrelated expectations when separate results improve diagnosis, not to enforce one assertion per test. Re-run a deliberately failing example to verify the output.',
    exceptions:
        'A single well-named assertion with an informative framework diff needs no custom message. Verbose messages that duplicate useful framework output are not an improvement.',
    supportingPublications: ['xunit-test-patterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['xunit-test-patterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
