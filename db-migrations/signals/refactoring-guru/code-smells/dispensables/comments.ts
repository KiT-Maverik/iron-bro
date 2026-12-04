import type { PublishedSignalSeed } from '../../../../types.js';
import { SignalCategoryCode } from '../../../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../../../signal-sets/index.js';

/** Reviewed source: signals/refactoring-guru/code-smells/dispensables/comments.md; historical RG-CS-013 remains provenance only. */
const signal = {
    slug: 'refactoring-guru-comments',
    name: 'Comments Compensating for Unclear Code',
    summary: 'Comments repeatedly compensate for opaque code instead of explaining genuine rationale or contracts.',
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
        "Comment-heavy code can signal that names, expressions and method boundaries do not communicate the implementation's intent. An author may annotate each branch or calculation because the structure is difficult to follow, then the prose becomes a second representation of the executable logic. The smell is explanatory comments **masking unclear code**, not comments in general. Chapter 5 of the second edition revisits misplaced, redundant and misleading prose: some commentary can be removed by expressive naming or a focused function, while an important rationale, API contract, non-obvious constraint or warning may still warrant a comment. Verify the code and prose actually agree before using the comment as a review source.",
    consequences:
        'When code changes without synchronized prose, a reader can follow an outdated explanation. Repeated mechanical commentary distracts from important constraints and makes reviewing logic harder.',
    detection:
        "Read a commented block without its explanatory prose and determine which part is genuinely unclear. Compare the prose with current behavior, tests and domain terminology; look for commentary that labels a hidden phase or explains a dense expression. Confirm that renaming, extraction or explicit invariants would remove the ambiguity. A comment explaining a non-obvious legal or protocol requirement is different from a line-by-line paraphrase of an if statement; **DO-001** concerns low-value documentation generally, so avoid duplicate findings for the same redundant prose.\n\n**Evidence threshold:** Quote the specific comment and the code it explains; identify a concrete maintenance hazard, such as the comment contradicting current behavior, an essential invariant described only in prose while the code implements opaque branching, or several call sites reconstructing the same rule because names/interfaces conceal it. Establish that a small behavior-preserving restructuring actually exposes that meaning better without losing rationale. Comment count, verbosity, or a reviewer's personal preference for no comments is **not** evidence. If the only issue is misleading/outdated instructions for consumers, prefer SEG-002; if it is generic redundant documentation, prefer DO-001; if it is a demonstrably opaque expression, prefer RG-RT-002. Do not file overlapping readability warnings for one root cause.",
    remediation:
        'Apply **Extract Variable** to complex expressions, **Extract Method** when a comment announces a coherent block, and **Rename Method** when a name hides what a method actually does. Use **Introduce Assertion** when a comment claims a necessary internal precondition and assertion semantics fit the runtime; prefer explicit validation for untrusted input. Keep comments explaining *why*, external constraints and algorithmic decisions that code cannot convey reliably. Confirm refactorings preserve branch and error behavior with tests.',
    exceptions:
        'Public API documentation, security decisions, legal notices, performance rationale and genuinely complex algorithms can benefit from comments. Removing them because they are comments would erase useful knowledge.',
    supportingPublications: ['code-complete-2e', 'refactoring-guru-smells-comments', 'clean-code-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-code-2e', 'code-complete-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
