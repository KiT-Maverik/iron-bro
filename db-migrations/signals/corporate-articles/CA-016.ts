import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/corporate-articles/CA-016.md; see adjacent provenance notes. */
const signal = {
    slug: 'corporate-behavioral-test-contract-drift',
    name: 'Behavioral Test Contract Drift',
    summary:
        'Test expectations are silently rewritten alongside implementation changes without an independently justified change in required behavior.',
    source: 'ai',
    category: 'TST',
    areas: ['tests'],
    problem:
        'An agent changes implementation and acceptance tests in the same refactor, updating expected values or removing scenarios to mirror the new implementation. The tests remain green but no longer protect the previous approved behavior, and changes to the contract are not explicitly authorized.',
    consequences:
        '- Regression tests cease to be an independent check on correctness.\n- Green CI obscures behavior regressions and reviewers can lose confidence in coverage.',
    detection:
        '- Compare changed acceptance assertions, fixtures, snapshots and removed scenarios with the base revision and the independently approved behavior or stakeholder acceptance conditions.\n- For every modified expected result, require a traceable specification/requirement decision or a demonstrated correction of a previous test error; examine whether an unintended implementation change was used as its own justification.\n- Exercise before/after behavior on representative edge cases and check whether the revised test would detect the old prohibited regression. A simultaneous test-and-code edit is a lead, not evidence of contract drift.\n- Distinguish this from CA-001 (tests initially encode an existing bug) and TE-018 (checks weakened to silence failures). Report one finding for a single underlying unauthorized contract change.',
    remediation:
        '- Retain stable, independently reviewed acceptance scenarios across implementation refactors.\n- When behavior intentionally changes, capture the approved new contract and update focused assertions with explicit rationale; consider protected test-data fixtures for critical behavior.',
    exceptions:
        '- Legitimate requirement changes warrant test changes after review.\n- Refactoring tests without changing their behavioral meaning is not an issue.',
    supportingPublications: [
        'martin-fowler-tests-as-data',
        'article-airbnb-infrastructure-accelerating-large-scale-test-migration-with-llms',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-airbnb'] as const satisfies readonly SignalSetSlug[];
export default signal;
