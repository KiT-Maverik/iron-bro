import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/testing/TE-037.md; source ID TE-037. */
const signal = {
    slug: 'test-oracle-reimplements-production-logic',
    name: 'Test Oracle Reimplements Production Logic',
    summary:
        'A test calculates its expected result through the same decisions or formulas as the implementation, allowing both sides to share a defect.',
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
        'A test computes the expected result by reproducing the algorithm, decision tree, lookup or transformation implemented by the system under test (SUT). When both calculations share an incorrect assumption or branch, the assertion can pass despite a defect. This concerns independence of the expected-result oracle, not the mere presence of arithmetic or iteration in a test.',
    consequences:
        '- A regression or specification error replicated on both sides passes without warning.\n- A test can become an expensive second implementation requiring synchronized updates rather than an independent correctness check.\n- Reviewers may mistake large numbers of parameter combinations for strong protection even when every expected value comes from the same algorithm.',
    detection:
        'Trace where expected values come from: requirements, independently verified examples, invariants or a reference implementation—or the same algorithm, lookup or decision helper as the SUT? Identify a plausible common-mode defect capable of producing matching but wrong values. Examine boundary predicates, rounding and conversions especially.\n\nDerived expectations can be valid when they directly encode an independently specified rule. Parameterized tests and property checks are not intrinsically suspect; the issue is whether their oracle is independent. Use TE-035 for a defective shared matcher rather than a copied expected-result algorithm.',
    remediation:
        'Add independently established known-answer cases for significant boundaries, documenting the basis of each expected value. Where appropriate, use a specification-derived invariant, trusted external reference or independent simpler implementation. Avoid replacing understandable expressions with unexplained magic constants. Confirm a plausible mutation of the SUT fails against the independent oracle.',
    exceptions:
        'Some mathematically transparent calculations, such as deriving an expected total from a stated pricing contract, are appropriate when independent of the implementation and simpler than the SUT. Property-based and differential tests intentionally calculate expectations; their value depends on a genuinely independent oracle or invariant.',
    supportingPublications: ['code-complete-2e', 'xunit-test-patterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['code-complete-2e', 'xunit-test-patterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
