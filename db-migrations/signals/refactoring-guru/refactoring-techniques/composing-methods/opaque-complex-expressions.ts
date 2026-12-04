import type { PublishedSignalSeed } from '../../../../types.js';
import { SignalCategoryCode } from '../../../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../../../signal-sets/index.js';

/** Reviewed source: signals/refactoring-guru/refactoring-techniques/composing-methods/opaque-complex-expressions.md; historical RG-RT-002 remains provenance only. */
const signal = {
    slug: 'refactoring-guru-opaque-complex-expressions',
    name: 'Opaque Complex Expressions',
    summary: 'Important business meaning is hidden inside difficult-to-read expressions.',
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
        'An expression combines multiple transformations, units or decisions in a form that hides intermediate domain meaning. A reviewer must mentally reconstruct which intermediate values are being compared or rounded, and the code gives no useful names for those steps. This is about *obscured intent*, not a fixed operator count.',
    consequences:
        'Incorrect precedence, grouping or conversion can survive review because the intended intermediate result is unclear. Reusing the same calculation elsewhere may duplicate an unrecognized business rule.',
    detection:
        "Inspect expressions that combine multiple predicates, nested ternaries, arithmetic conversions or transformations. Ask the reviewer to restate the intermediate concepts without relying on a comment; identify a specific ambiguous branch, unit, domain term or repeated subexpression. For example, `price * (1 - discount) * (1 + tax)` may benefit from named net-price and tax steps if their rounding rules differ; `a && b` rarely does. Check operator precedence, short-circuiting and whether proposed names reveal intent rather than merely mirroring syntax.\n\n**Actionable threshold:** Name the exact ambiguous business intermediate, unit, rounding boundary or alternative branch interpretation, and give an input/change that would expose the ambiguity or regression risk. If the expression is a recognizable formula and the supposed improvement is only a personal preference for more variables, **do not report**. Distinguish AR-020's truly redundant temporary bindings: extracting one meaningful domain concept can improve clarity, while inserting syntactic aliases can make the result worse. Do not recommend a refactor until equivalence, evaluation order and precision are testable.",
    remediation:
        'Extract meaningful, narrowly scoped intermediate values or pure predicates; for a complex conditional, **Decompose Conditional** into named condition and branch operations where that improves ownership. Preserve evaluation count, short-circuit behavior, rounding, null handling and mutation order. Test boundary inputs and side effects before moving expressions across branches.',
    exceptions:
        'Compact mathematical formulas, recognizable idioms and expressions with a clear domain meaning can be easier to audit intact. Do not add single-use bindings that only rename syntax, or extract effectful expressions in a way that changes when they execute.',
    supportingPublications: [
        'code-complete-2e',
        'refactoring-guru-extract-variable',
        'refactoring-guru-decompose-conditional',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['code-complete-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
