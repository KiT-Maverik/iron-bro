import type { PublishedSignalSeed } from '../../../../types.js';
import { SignalCategoryCode } from '../../../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../../../signal-sets/index.js';

/** Reviewed source: signals/refactoring-guru/refactoring-techniques/simplifying-conditional-expressions/excessive-conditional-nesting.md; historical RG-RT-013 remains provenance only. */
const signal = {
    slug: 'refactoring-guru-excessive-conditional-nesting',
    name: 'Excessive Conditional Nesting',
    summary: 'Nested conditions bury the successful path or make edge cases difficult to follow.',
    source: 'ai',
    category: SignalCategoryCode.MNT,
    areas: ['cross-cutting'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "Independent preconditions or exceptional cases are expressed as a pyramid of nested `if` statements, hiding the operation's main path. The smell is unnecessarily coupled control flow: actual hierarchical decisions may need nesting.",
    consequences: 'Reading the main operation requires tracing many scopes and exceptions are easy to overlook.',
    detection:
        'Chapter 8 contrasts conditionally handling return codes at each nested call with using an appropriate error channel and extracting normal work from error recovery. The author prefers exceptions where available but acknowledges languages and contracts where explicit returned errors are idiomatic (notably Go). Look for an actual buried success path or inconsistent cleanup contract; do not demand exceptions in languages whose safe error flow uses `Result` or explicit error values. \nMark the success path, exit points, side effects and cleanup obligations in a candidate method. Look for nested guards such as `if (user) { if (enabled) { if (authorized) { ... }}}` where failure cases could return early without changing meaning. Confirm that extraction reduces reasoning effort; nested business decision trees and structured resource handling may be clearer as-is.\n\n**Actionable review gate:** Identify the independent preconditions and the exact buried successful operation, then write the equivalent early-exit decision table (including which checks run, in what order). Recommend guard clauses only when this representation eliminates a real need to track several nested branches or reduces duplication without obscuring domain branching. A nesting count, visual indent depth or personal taste is **not** sufficient evidence. If the nested structure directly expresses hierarchical policy and stays easy to test, withhold the finding. Compare with RG-RT-011 for redundant branches rather than filing both for one root cause.',
    remediation:
        'Apply **Replace Nested Conditional with Guard Clauses** for independent invalid/exceptional conditions, keeping their order explicit. Keep the primary operation at the outer scope, name complex guards when useful and test each rejection path. Before introducing early returns or throws, verify resource release, transactions, logs and `finally`/defer semantics.',
    exceptions:
        'Nested conditions that express legitimate parent-child branches, pattern matching or shared work may be more coherent than a sequence of exits. Do not trade one nested condition for numerous duplicated validations.',
    supportingPublications: [
        'code-complete-2e',
        'refactoring-guru-replace-nested-conditional-with-guard-clauses',
        'clean-code-2e',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-code-2e', 'code-complete-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
