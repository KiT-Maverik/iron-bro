import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'unnecessary-intermediate-variables',
    name: 'Unnecessary Intermediate Variables',
    summary: 'One-use local variables add no semantic clarity, narrowing, or debugging value.',
    source: 'human',
    category: SignalCategoryCode.CDQ,
    areas: ['repository'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `A one-use intermediate variable is introduced without providing semantic clarity, narrowing, or debugging value.`,
    consequences: `Meaningless intermediates inflate navigation and diffs, forcing a reader to resolve two names for one operation. However, inlining an expression with side effects or flow-sensitive typing may make behavior or types harder to understand, so the extra binding must first be shown to lack purpose.`,
    detection: `Find single-use variables introduced immediately before their only consumer, then compare the full expression with the proposed inlined form. For example, \`const saved = persist(order); return saved;\` is a candidate when \`saved\` adds no domain meaning; \`const isEligible = age >= minimumAge && verified; return isEligible;\` may communicate an important decision. Check whether a binding establishes type narrowing, a breakpoint, a readability boundary, stable evaluation count or a useful debug value. Do not report solely from use count.

**Finding threshold:** A one-use binding is a candidate only when it demonstrably obscures the actual expression, introduces a misleading semantic hop, or creates material maintenance cost. Compare the original and inlined forms with a concrete reader task or change example. If both are comparably clear and there is no independent negative consequence, treat this as a harmless style preference and **do not report**. One read or one write is only a search cue, not sufficient evidence.`,
    remediation: `Apply **Inline Temp** only for a truly redundant local: substitute the expression at its use, remove the binding and preserve exactly one evaluation with the same short-circuit and side-effect order. Retain a named value when it expresses a domain concept or prevents repeated expensive work. Run affected type checks and behavior tests, particularly around async evaluation and narrowing.`,
    exceptions: `One-use bindings frequently clarify a domain step, support debugging, isolate effects, improve inference/narrowing or reduce line complexity. Not all extra local variables are engineering debt.`,
    supportingPublications: ['agent05-refactoring-inline-temp-1ha19w6'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
