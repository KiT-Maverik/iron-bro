import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/testing/TE-026.md; source ID TE-026. */
const signal = {
    slug: 'obscured-test-intent',
    name: 'Obscured Test Intent',
    summary:
        'Fixture mechanics, irrelevant data or hidden expectations make it difficult to infer what behavior a test protects.',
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
        "The relationship between a test's significant inputs, action and expected outcome is obscured by unrelated fixture attributes, magic values, deeply nested setup helpers, or assertions that describe mechanics instead of the business guarantee. A test can be short and still have this problem.",
    consequences:
        '- Test readers cannot tell whether a change legitimately affects the expected behavior.\n- Maintainers may preserve incidental details while accidentally weakening the intended check.',
    detection:
        "Identify the test's **significant preconditions, action and expected outcome**. Trace each value from fixture creation through assertion; determine whether a reader can understand the contract without reverse-engineering helper internals or external data. Concrete causes include:\n\n- **General Fixture / implicit setup:** a shared `setUp` or `beforeEach` creates unrelated objects or hides the relevant initial state.\n- **Mystery Guest:** external files, database rows or snapshot baselines determine the answer without a discoverable explanation of their meaning.\n- **Irrelevant Information / indirect testing:** deep object construction, magic IDs, incidental helpers or an unnecessarily distant entry point obscure the causal inputs.\n- **Parameterized fixtures:** anonymous positional values or a utility method hide which case and expected result are under review.\n\nChapter 27 distinguishes meaningful Literal/Derived Values from incidental Generated/Dummy Values; the issue is the **lost relationship**, not the mere presence of literals, test helpers or data-driven cases. Check whether TE-002 (excessive scenario scope), TE-021 (invalid or unrepresentative values) or TE-037 (copied production oracle) describes the more specific underlying defect.\n\n**Finding threshold:** Name the exact contractual condition a reader cannot reconstruct from the test, such as which fixture record makes authorization fail, which value sets the boundary, or which hidden helper chooses the expected total. Follow that value to its assertion, and identify a plausible maintenance mistake or false-green path caused by the obscurity. Tests are not defective solely because they use a fixture builder, several helpers, magic-looking numbers or custom naming; when a short explanatory name or a documented helper already makes the scenario independently understandable, withhold the finding. Prefer TE-025 for actual failure-output ambiguity, TE-031 for duplicated mechanics and TE-035 for incorrect assertion helpers rather than issuing several readability findings for one cause.",
    remediation:
        'Make consequential fixture inputs and independently justified expected outcomes visible near the test. Use self-describing/distinct values where a field swap matters; express simple domain relationships through named constants or derived values when independent of the SUT. Move incidental object creation to narrow, intent-revealing helpers; prefer test-specific setup over a broad General Fixture. For large golden files, retain discoverable source references and trustworthy baselines rather than blindly inlining everything. Avoid introducing further indirection merely to remove a few explicit lines.',
    exceptions:
        'A well-known domain fixture, deliberate acceptance flow or test-specific helper may be more readable than fully inlined setup. Do not require every fixture field to appear in each test.',
    supportingPublications: ['xunit-test-patterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['xunit-test-patterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
