import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-037.md; database identity is allocated on import. */
const signal = {
    slug: 'behavior-preserving-refactor-without-credible-regression-verification',
    name: 'Behavior-Preserving Refactor Without Credible Regression Verification',
    summary:
        'A significant structural change is presented as behavior-preserving without a relevant baseline or executed checks of the existing contract.',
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
        'Chapter 2 of the second edition demonstrates a sequence of small transformations to a Roman-numeral parser while keeping tests passing; Chapter 3 maintains an existing test suite through increasingly extensive design and dependency refactoring. These are concrete examples of preserving an executable behavioral baseline, not proof that all intermediate transformations were risk-free.\n\nA change moves responsibilities, rewrites an algorithm, replaces a dependency, renames an API or alters execution order while claiming to be a refactor that preserves existing externally observable behavior. However, the affected contracts and critical edge cases have neither a reliable pre-change baseline nor a suitable post-change verification. The defect is a **specific unverified behavioral-preservation claim**, not an insistence that every whitespace edit or mechanical rename requires a new test suite.',
    consequences:
        '- Regressions in error semantics, ordering, serialization, compatibility or boundary cases can be introduced during otherwise beneficial cleanup.\n- Reviewers cannot tell which behavior was intentionally changed versus accidentally lost.\n- Large batched edits obscure the particular transformation responsible for a failure.',
    detection:
        "Identify the specific structural change and the claim that observable behavior is preserved. Enumerate affected contracts: successful results, invalid inputs, errors, side effects, ordering, resource lifetimes, compatibility, and consequential performance characteristics. Compare a trustworthy pre-change baseline with the revised behavior. Check that relevant tests, contract checks, characterization examples, or justified alternative evidence actually ran against the revision under review—not merely that test files or a CI workflow exist.\n\nChapter 2's Roman-numeral cleanup and Chapter 10's Video Store refactor illustrate incremental changes under a retained baseline; Chapter 14 presents TDD, TCR, and Small Bundles as alternative disciplines rather than mandatory rituals. Chapter 17 demonstrates that regenerating an AI implementation after a prompt tweak can affect unrelated casing or punctuation. The debate appendix illustrates a different failure: equal prime-generator outputs concealed lost early termination and a performance regression. For an evidenced hot-path lost early exit, prefer **CC-064** over duplicating that finding here.\n\nConfirm a consequential preservation risk that the available evidence does *not* address. A missing green CI badge alone is insufficient; tiny semantics-preserving changes require proportionate checks. Distinguish **CC-023** (general lack of regression protection) and **TE-008** (not executing the test feedback loop) from this signal's specific, unsupported refactoring claim.\n\n**Large-scale codemod check (Software Engineering at Google, Chapter 22):** if a multi-file automated transformation is declared behavior-preserving, inspect the transformation's invariant, representative before/after diffs and targeted tests for independently commit-able shards. Check the change's intended contract and interactions between shards, including shared headers or generated definitions, rather than trusting a large green status at face value. Machine generation can improve confidence, but broad search-and-replace or tool success alone is not semantic proof. A verified typed codemod with compiler-enforced invariants and an appropriate targeted suite may need less manual validation than unrelated behavior edits.",
    remediation:
        'Establish a baseline of observable behavior with focused characterization, contract, integration or property tests before changing high-risk logic, or capture a justified alternative verification artifact. Break large transformations into independently reviewable steps where practical, run focused checks after meaningful changes and the appropriate full integration gate before release. Chapter 14 makes small, reversible changes with unit and acceptance tests kept passing; Chapter 16 first repairs observed failures, then runs the relevant broader suite after structural steps. Distinguish deliberate bug fixes from behavior-preserving cleanups and document both. Compare public error behavior, ordering, boundaries and side effects, not just successful outputs. Document any intentional contract changes separately from the refactor.\n\nMartin links continual refactoring to rapid repeatable tests (*The Clean Coder*, Chapter 1, pp. 14–15). Here that provides a rationale for testing the relevant observable contract during an actual structural change, not an automatic recommendation to refactor every edited file or demand exhaustive coverage of trivial code.',
    exceptions:
        "Chapter 32 describes tiny cleanups as exercises in the code's flexibility and in the developer's understanding, while admitting such changes may not objectively improve the result. Therefore, a minor refactor is not automatically a defect and an unfamiliar author's stylistic choice is not proof of harm. The actionable CC-037 condition remains an **unsupported behavioral-preservation claim** after a consequential change; trivial whitespace or local naming changes need only proportionate verification.\nPurely syntactic formatting changes, compiler-proven mechanically equivalent renames, generated migrations with reliable verification and changes already protected by comprehensive existing tests may need no additional tests. Significant intentional behavior changes require updated specifications rather than an impossible promise of identical results. Full-suite runs on every intermediate local edit are not necessary when appropriate focused validation and final gates are available.",
    supportingPublications: [
        'software-engineering-at-google',
        'clean-code-1e',
        'clean-code-2e',
        'the-clean-coder',
        'ub-mode-guide-rev-3da62bf',
        'a-philosophy-of-software-design',
        'code-complete-2e',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'software-engineering-at-google',
    'clean-code-1e',
    'clean-code-2e',
    'the-clean-coder',
    'a-philosophy-of-software-design',
    'code-complete-2e',
] as const satisfies readonly SignalSetSlug[];
export default signal;
