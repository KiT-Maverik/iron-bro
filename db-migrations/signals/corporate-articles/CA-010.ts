import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/corporate-articles/CA-010.md; see adjacent provenance notes where present. */
const signal = {
    slug: 'corporate-evaluation-overfitting',
    name: 'Evaluation Overfitting',
    summary:
        'An evaluation rubric passes a single development example but fails representative inputs from its stated domain.',
    source: 'ai',
    category: 'TST',
    areas: ['tests', 'tooling'],
    problem:
        'An AI evaluation rubric is repeatedly tuned against one sample and contains assumptions tied to that sample, rather than judging the general task. Scores look good while the evaluator is ineffective on other cases.',
    consequences:
        '- The system optimizes a proxy instead of the intended user outcome.\n- New content formats or task variants regress despite passing development evals.',
    detection:
        '- Locate evaluation rubric changes and the sample cases that shaped them. Inspect rules for literal anchors, document-specific phrasing, fixed ordering or labels unrelated to the stated general task.\n- Use representative held-out positive and negative cases from the supported domain, varying structure, length, vocabulary and edge conditions. Compare evaluator judgments with an independent domain-approved reference, not its original development sample.\n- Identify a meaningful generalization failure before reporting; a narrowly scoped evaluator is acceptable if scope and downstream claims explicitly match it.',
    remediation:
        '- Separate invariant acceptance criteria from task-specific examples and remove clauses tied only to the development sample.\n- Maintain a held-out regression set with difficult counterexamples, adjudicate disagreements independently, and rerun the set after each rubric change. Do not tune on the evaluation set itself.\n- If only one document is supported, state that limitation rather than expanding evaluation claims without evidence.',
    exceptions:
        '- A rubric intentionally scoped to one document or narrow benchmark is valid if the limitation is explicit and downstream decisions do not presume generality.',
    supportingPublications: [
        'article-youtube-watch-6tjfjhpjvh0',
        'article-aietalks-talks-i-let-agents-refactor-my-codebase-for-3-weeks-then-i-read-the-code',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
