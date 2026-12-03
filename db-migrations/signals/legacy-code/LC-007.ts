import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/legacy-code/LC-007.md; PostgreSQL owns identity. */
const signal = {
    slug: 'legacy-code-characterization-baseline-treated-as-intended-behavior',
    name: 'Characterization Baseline Treated as Intended Behavior',
    summary:
        'Tests that record legacy output are used as unquestionable requirements despite credible evidence that a captured behavior is defective or unresolved.',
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
        'A characterization test appropriately records what existing software **currently does**, but that captured output is subsequently treated as the authoritative specification of what software **must do**, even when project evidence flags it as suspicious, incorrect, or awaiting a product decision. A meaningful bug fix may then be blocked or reverted solely because it changes a historical output. Feathers explicitly distinguishes characterization tests, which preserve observed behavior, from a normative specification.\n\nThe signal is **misclassification of an observed baseline as a verified requirement**, not the use of characterization testing or copying actual output into assertions.',
    consequences:
        '- Known defects or accidental behavior become entrenched because test expectations are mistaken for domain requirements.\n- Legitimate fixes appear as regressions without an explicit decision about compatibility and users who rely on prior behavior.\n- Reviewers cannot distinguish intentionally preserved legacy compatibility from a behavior contract that has never been validated.',
    detection:
        'Find a specific characterization test or golden fixture whose expected value was recorded from legacy execution. Look for repository-supported evidence that the value is questionable: a documented bug, conflicting user-facing contract, product ticket, migration note, known invalid result, or test comment identifying uncertainty. Trace whether the expectation is used to reject a justified change **without a separate contract or compatibility decision**. Confirm the discrepancy and who depends on the historic result; do not infer that an unusual expected value is wrong merely because it seems surprising. Distinguish from **CC-025** (disabled test with an unresolved expectation), **TE-015** (coverage metrics replacing meaningful assertions), and **CC-037** (insufficient evidence that a refactor preserved existing behavior).',
    remediation:
        'Keep the characterization baseline explicit as evidence of _existing_ behavior, not normative approval. Mark disputed cases with the precise uncertainty and connect them to a tracked decision about correctness, compatibility and rollout. Once intended behavior is established, add or update specification-level tests and revise the characterization expectation deliberately. For externally depended-on defects, plan a compatible migration or opt-in change rather than silently deleting the historical case.',
    exceptions:
        'Preserving observed behavior is exactly the goal of characterization tests, and historical compatibility can be a valid contract even when behavior looks surprising. A test asserting old behavior is not a defect without credible counter-evidence and an unresolved or mishandled distinction between actual and intended behavior. Characterization tests need not carry a redundant product-specification label when their role and expectations are clear.',
    supportingPublications: ['working-effectively-with-legacy-code'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['working-effectively-with-legacy-code'] as const satisfies readonly SignalSetSlug[];
export default signal;
