import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/testing/TE-004.md; original ID TE-004. */
const signal = {
    slug: 'monolithic-test-suite',
    name: 'Monolithic Test Suite',
    summary:
        'The project lacks meaningful test subsets or tiers, leaving a full-suite run as the only practical validation option.',
    source: 'human',
    category: SignalCategoryCode.TST,
    areas: ['tests', 'ci-cd'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A repository offers a global test command but no practical, meaningful subsets, such as smoke tests, focused behavioral suites or affected-package checks.',
    consequences:
        '- Agents wait for unrelated tests even when validating localized changes.\n\nA monolithic all-or-nothing suite prevents developers from obtaining focused feedback on a small change and consumes unnecessary CI minutes during iterative work. Unrelated failures can block the diagnosis and rollout of a narrowly scoped fix; the problem is the inability to select credible subsets, not the total number of tests.',
    detection:
        "Inspect actual commands and native runner selectors for single tests, named suites, smoke tests, changed packages and complete validation. Determine whether a localized change can obtain meaningful, repeatable feedback without unrelated full-suite execution and whether a required broad gate still exists. Meszaros's Named Test Suite is one possible mechanism, not a mandatory implementation.\n\nConfirm a real feedback problem rather than demanding artificial tiers in a small, fast repository. TE-009 is narrower when focused commands exist but agents cannot discover or invoke them; TE-005 applies if intended baseline tests are accidentally omitted.\n\n**Feedback-speed trade-off (Khorikov, Ch. 4):** Check whether a frequently used validation command pays avoidable end-to-end or out-of-process setup costs before reaching the focused contract. Prefer a useful fast-feedback path while retaining adequate integration and system coverage. Do not mandate a fixed unit/integration/end-to-end ratio: a CRUD-oriented product with little algorithmic logic may appropriately rely more heavily on integration tests, and a small suite that already runs quickly does not need artificial tiers.",
    remediation:
        'Expose usable fast/targeted and broader validation paths using native selection, named suites or affected-package execution. Document what each tier covers and when the required full gate runs. Verify that focused commands execute the intended tests and that selective suites do not silently remove required coverage.',
    exceptions:
        'A small, fast suite may legitimately have a single command; do not introduce artificial tiers without a meaningful feedback or assurance benefit.',
    supportingPublications: [
        'software-engineering-at-google',
        'unit-testing-principles-practices-patterns',
        'xunit-test-patterns',
        'working-effectively-with-legacy-code',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'software-engineering-at-google',
    'unit-testing-principles-practices-patterns',
    'xunit-test-patterns',
    'working-effectively-with-legacy-code',
] as const satisfies readonly SignalSetSlug[];
export default signal;
