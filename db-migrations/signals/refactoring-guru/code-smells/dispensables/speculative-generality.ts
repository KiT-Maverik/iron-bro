import type { PublishedSignalSeed } from '../../../../types.js';
import { SignalCategoryCode } from '../../../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../../../signal-sets/index.js';

/** Reviewed source: signals/refactoring-guru/code-smells/dispensables/speculative-generality.md; historical RG-CS-018 remains provenance only. */
const signal = {
    slug: 'refactoring-guru-speculative-generality',
    name: 'Speculative Generality',
    summary: 'Unused extension points and abstractions impose present maintenance cost for unconfirmed future needs.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['cross-cutting'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "Classes, interfaces, flags, fields and parameters are introduced for hypothetical scenarios without current requirements or verified users. The source focuses on unused scaffolding created 'just in case'; the primary issue is the cost of unrealized flexibility, not every unused symbol. It can manifest as abstract hierarchies with only one meaningful variant or option objects offering unsupported modes.",
    consequences:
        'Consumers must understand and test unneeded branches, and future work is constrained by premature assumptions. Extra layers obscure the actual supported contract and can make a simple change look like a framework migration.',
    detection:
        'Chapter 18 frames YAGNI as a practical question about the cost of *not* building a speculative hook yet. Trace whether current consumers, compatibility commitments or near-term supported variation justify an extension point, and whether the proposed generalization adds a concrete navigation or maintenance burden now. An interface with only one implementation, by itself, is not evidence of this smell.\nTrace each extension point to production consumers, supported external API clients, tests and committed requirements. Inspect whether extra types or options demonstrably complicate the current implementation; absence of internal calls alone does not prove irrelevance. **AR-009** covers premature abstractions, **AR-010** speculative functionality and **AR-012** leftover dead code: use one signal for one underlying unsupported feature, not multiple findings for its symptoms.',
    remediation:
        'Use **Collapse Hierarchy** for unused abstraction layers, **Inline Class** for unnecessary delegation, **Inline Method** for trivial speculative methods and **Remove Parameter** for unsupported options; delete unused fields after confirming consumers. Simplify incrementally while retaining behavior and API compatibility. If an explicit extension contract exists, constrain and document it rather than stripping genuine capabilities.\n\n**Collapse Hierarchy** is one option when no supported client needs the hypothetical subtype or extension layer. Verify registered plugins, versioned API guarantees and committed requirements before removal, and simplify inheritance rather than replacing it with another speculative abstraction.\n\nAn **Abstract Factory** for nonexistent product families, a **Command** framework without lifecycle requirements, or a **Visitor** hierarchy without meaningful independent operations can become **Speculative Generality**. Confirm whether there are actual variants, undo/queue/audit needs, or stable element types with evolving operations before simplifying. A public extension contract can justify the structure even when this repository has only one consumer.',
    exceptions:
        'A library or framework may expose hooks that its own source never calls because consumers rely on them. Test helpers, public compatibility commitments and funded near-term features can justify some unused-looking surface.',
    supportingPublications: [
        'refactoring-guru-smells-speculative-generality',
        'refactoring-guru-collapse-hierarchy',
        'clean-code-2e',
        'refactoring-guru-design-patterns-abstract-factory',
        'refactoring-guru-design-patterns-command',
        'refactoring-guru-design-patterns-visitor',
        'code-complete-2e',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-code-2e', 'code-complete-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
