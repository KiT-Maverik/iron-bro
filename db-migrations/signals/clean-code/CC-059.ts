import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-059.md; database identity is allocated on import. */
const signal = {
    slug: 'test-oracle-reuses-the-production-decision-logic',
    name: 'Test Oracle Reuses the Production Decision Logic',
    summary:
        'A test calculates its expected outcome from the same application rule, lookup table or implementation function it is supposed to verify, so both can agree on a wrong result.',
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
        'A test verifies a pricing, validation, tax, eligibility, transformation or policy algorithm but derives its _expected answer_ from the very same mutable rule table, function, expression or branch structure used by the implementation under test. If the underlying rule or its interpretation is wrong, the implementation and test can return the same wrong answer. The resulting green test confirms **agreement with itself**, not conformity to an independently specified behavior.\n\nIn Chapter 9, the author builds a table-driven tax-bracket algorithm but deliberately keeps the expected tax amounts in tests calculated independently, rather than importing the production `tax_brackets` table. He treats tests as a separate expression of intended behavior. This source supports a **conditional oracle-independence finding**, not a ban on sharing immutable fixtures or all test utilities.',
    consequences:
        "- A wrong boundary, tier, rate or default propagated into the implementation's lookup table can also alter test expectations, concealing the defect.\n- A refactor may preserve erroneous calculations instead of the intended business contract.\n- A reviewer can mistake test-code reuse for independent validation when the expected answer is only a restatement of the implementation's decisions.",
    detection:
        'Choose a consequential test and identify exactly where its expected result originates. Trace its fixture data, test helpers, shared constants, tables and formulae _as well as_ the application path being exercised. If both paths depend on the same business-rule implementation or mutable decision table, find a representative independently specified case (e.g. a known bracket boundary, tax amount, protocol fixture or product-approved example) and compare the expected outcome against it. Show how a plausible mistake in the shared rule could make both the test and production code agree incorrectly. Merely importing the same schema, field names, enum of supported variants or stable sample input is not sufficient.\n\nDistinguish **TE-011** (tests coupled to private execution steps), **CC-055** (AI-generated code and tests agreeing on an independently unverified interpretation of a requirement) and **CC-023** (missing effective regression protection in general). This signal is specifically about a **shared calculation/decision source for the test oracle**, regardless of how the code was authored. Avoid duplicate reports when a single observation is fully covered by another more specific signal.',
    remediation:
        'Derive expected results from independent, authoritative examples, contracts, separately reviewed fixtures, a trusted reference implementation or manually verified boundary calculations. Keep expected cases visible, particularly around decision changes, endpoints and error conditions; do not copy the production lookup table to generate a second table with identical assumptions. Use separate oracle logic only where it is sufficiently independent and justified; do **not** build a redundant production-grade implementation merely for tests. Add focused boundary and negative cases, execute them and confirm that intentional policy changes require an explicit test-expectation decision.',
    exceptions:
        'It is legitimate to reuse common input builders, type schemas, immutably specified protocol constants, serialization infrastructure or trusted golden data whose authority lies **outside** the tested decision logic. Metamorphic/property tests can provide independent guarantees without individually hand-coded answers. Internal equivalence tests intentionally comparing two implementations have a different contract and are not evidence of a self-referential oracle merely because they share certain fixtures. No finding is warranted without a credible common-mode mistake that the current tests could miss.',
    supportingPublications: ['unit-testing-principles-practices-patterns', 'clean-code-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'unit-testing-principles-practices-patterns',
    'clean-code-2e',
] as const satisfies readonly SignalSetSlug[];
export default signal;
