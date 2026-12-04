import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/testing/TE-013.md; original ID TE-013. */
const signal = {
    slug: 'duplicated-test-scenarios',
    name: 'Duplicated Test Scenarios',
    summary: 'Multiple tests provide equivalent coverage without additional regression protection.',
    source: 'ai',
    category: SignalCategoryCode.TST,
    areas: ['tests'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Several tests repeat the same scenario and assertions through slightly different setups. Duplicated coverage occurs when several tests share the same behavioral equivalence class, operation and expected outcome, and none exercises a distinct boundary, failure mode or contract. Similar-looking code is not enough: tests for independent risk partitions are not redundant.',
    consequences:
        '- Test execution and maintenance grow without distinct protection. A repeated test case increases execution, fixture and review cost, amplifies identical failure noise and can obscure which distinct scenarios have coverage. Consolidation is valuable only when this cost is meaningful and no regression-detection ability is lost.',
    detection:
        'Compare candidate test cases by significant starting state, action, expected outcome, equivalence class and regression risk—not by name or superficial code similarity. Ask whether each would detect a distinct plausible fault, protect a boundary/error case or improve diagnosis. Several rows of a parameterized test can be meaningfully different; conversely different literal values may exercise the same partition with identical protection.\n\nOnly classify redundancy when cases add no independent assurance and consolidation does not sacrifice clarity. TE-031 concerns duplicated fixture/assertion _mechanics_ across tests that protect different behaviors, not duplicated behavioral scenarios.',
    remediation:
        'Retain distinct boundaries and error paths. Consolidate semantically equivalent repetitions into a clearer single case or properly reported parameterized table, preserving case identities and independent expected outcomes. Verify that the remaining case still detects representative regressions and that refactoring does not hide several meaningful behaviors inside an opaque loop.',
    exceptions:
        'Similar-looking tests may protect separate legitimate regressions. Multiple tests may be deliberately retained as independent evidence at different boundaries or regression suites. Separate error partitions, data-dependent behavior, meaningful diagnostics or contractual variants should not be collapsed merely for deduplication.',
    supportingPublications: ['xunit-test-patterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['xunit-test-patterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
