import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/testing/TE-043.md; source ID TE-043. */
const signal = {
    slug: 'randomized-test-inputs-cannot-be-reproduced-or-classified',
    name: 'Randomized Test Inputs Cannot Be Reproduced or Classified',
    summary:
        'Uncontrolled random fixtures cross behavior boundaries without recording the seed or expected property, making failures irreproducible and passing results uninformative.',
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
        'An automated test chooses random values whose characteristics change the expected behavior—for example positive versus negative numbers, minimum/maximum string lengths or invalid foreign keys—but treats every generated case as though the same assertion applies. On failure, the test may not retain the seed or generated input. Uncontrolled input variation then changes pass/fail results without a code change.',
    consequences:
        '- A failing case cannot be replayed reliably because the triggering generated values were lost.\n- Random selections may silently avoid important boundaries, giving inconsistent regression evidence.\n- Agents can waste time debugging an apparent intermittent production bug caused by invalid or mismatched test data assumptions.',
    detection:
        'Inspect generators and the properties their values feed. Decide whether randomness only supplies irrelevant unique IDs or crosses contract-significant partitions (valid/invalid values, limits, dates or lengths). If one expected outcome is used across multiple partitions, verify it remains correct for each generated case.\n\nFor property/fuzz tests, inspect actual failure output: are the failing input and seed or equivalent replay state preserved, and can the example be rerun? Recording a seed alone does not control an external dependency (TE-028). Random input is not inherently problematic.',
    remediation:
        'Constrain generators to the intended preconditions or define separate properties for distinct equivalence classes. Record exact failing examples, seeds and shrinking/replay details, and retain deterministic cases for critical boundaries. For identity-only uniqueness, use run-scoped values within the valid domain rather than varying behavior-significant attributes. Intentionally fail a generated case to confirm replay works.',
    exceptions:
        "Property-based and fuzz tests deliberately explore varied inputs and are valuable when properties, recording, shrinking and replay are adequate. Distinct generated IDs are often required for isolated persistent fixtures, and nondeterminism is not a defect if the test's intended contract and reproducibility mechanism explicitly account for it.",
    supportingPublications: ['xunit-test-patterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['xunit-test-patterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
