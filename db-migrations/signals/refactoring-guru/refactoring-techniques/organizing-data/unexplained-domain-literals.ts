import type { PublishedSignalSeed } from '../../../../types.js';
import { SignalCategoryCode } from '../../../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../../../signal-sets/index.js';

/** Reviewed source: signals/refactoring-guru/refactoring-techniques/organizing-data/unexplained-domain-literals.md; historical RG-RT-010 remains provenance only. */
const signal = {
    slug: 'refactoring-guru-unexplained-domain-literals',
    name: 'Unexplained Domain Literals',
    summary: 'An unexplained literal hides a policy, unit or threshold that should have a clear name.',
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
        'A literal number or string embeds a domain policy, unit, format or threshold without a meaningful name or explanation. For example, `if (retryCount > 7)` hides whether `7` is a contractual retry cap or an arbitrary choice. **A single consequential literal can be a problem; repetition is additional evidence, not a prerequisite.**',
    consequences:
        'Reviewers cannot tell whether a number represents a business limit, unit, timeout or arbitrary choice. Policy changes may miss other uses or unintentionally modify unrelated occurrences with the same literal value.',
    detection:
        'Inspect literals in conditions, calculations and configuration across the change or call path. Ask whether the literal has an obvious mathematical/protocol meaning or encodes a policy likely to change, needs a unit, or must agree across consumers. Check whether an existing canonical constant, schema or named type already captures the meaning. Do not flag every numeric token or every nonrepeated string.',
    remediation:
        'Use **Replace Magic Number with Symbolic Constant** where the name conveys policy and ownership. Define a single appropriately scoped constant (or configuration setting for an actual deployment choice), specify units where ambiguous, and update only semantically identical uses. Cover policy boundaries with tests; keep protocol values synchronized with their external specification.',
    exceptions:
        '`0`, `1`, obvious arithmetic, simple local table indexes and self-evident standard/protocol literals are often clearer inline. Avoid global constant registries or extracting a constant solely to satisfy a style rule.',
    supportingPublications: ['code-complete-2e', 'refactoring-guru-replace-magic-number-with-symbolic-constant'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['code-complete-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
