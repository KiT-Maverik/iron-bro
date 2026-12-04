import type { PublishedSignalSeed } from '../../../../types.js';
import { SignalCategoryCode } from '../../../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../../../signal-sets/index.js';

/** Reviewed source: signals/refactoring-guru/refactoring-techniques/simplifying-conditional-expressions/redundant-conditional-structure.md; historical RG-RT-011 remains provenance only. */
const signal = {
    slug: 'refactoring-guru-redundant-conditional-structure',
    name: 'Redundant Conditional Structure',
    summary: 'Branches repeat the same outcome or statements without independently meaningful distinctions.',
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
        'Several conditions lead to the same outcome or branches repeat a common operation without a meaningful distinction. For example, two independent checks each return the same error while expressing the same eligibility rule, or both branches call identical cleanup code. Similar text alone does not guarantee equivalent behavior.',
    consequences: 'The control flow obscures common intent and modifications drift across branches.',
    detection:
        'Compare branch outcomes **and observable effects**, including logging, exceptions, mutation, short-circuiting and termination. Prove that repeated operations serve the same purpose and can execute at the proposed shared location for every path. Check whether guards intentionally distinguish error reasons or authorization states; an equal return value is insufficient evidence.',
    remediation:
        'Apply **Consolidate Conditional Expression** for truly equivalent decisions, ideally naming a coherent predicate, or **Consolidate Duplicate Conditional Fragments** for common operations. Place shared work only where it preserves which paths execute it, execution order, early returns and exception behavior. Add branch tests before deleting conditions.',
    exceptions:
        'Distinct diagnostics, auditing, priority/precedence requirements or independent change drivers can justify similar-looking checks. Do not merge conditions when this hides critical decisions or changes side effects.',
    supportingPublications: [
        'code-complete-2e',
        'refactoring-guru-consolidate-conditional-expression',
        'refactoring-guru-consolidate-duplicate-conditional-fragments',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['code-complete-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
