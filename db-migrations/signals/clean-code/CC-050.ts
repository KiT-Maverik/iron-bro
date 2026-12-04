import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-050.md; database identity is allocated on import. */
const signal = {
    slug: 'consumer-coupled-to-unused-interface-capabilities',
    name: 'Consumer Coupled to Unused Interface Capabilities',
    summary:
        'A consumer imports or implements a broad contract whose unrelated members create demonstrated modification, build, deployment, or test coupling.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['api', 'dependencies'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "A consumer requires only a narrow part of an interface or module but depends on a much broader contract. Changes to unrelated operations then force the consumer to update declarations, rebuild or redeploy, supply irrelevant stubs, or risk unrelated breakage. The second edition's Interface Segregation discussion emphasizes **client-side coupling**; interface size by itself is not sufficient evidence.",
    consequences:
        '- A narrow consumer changes when capabilities it never uses are modified.\n- Tests require irrelevant mock methods or expose consumers to unneeded dependency closure.\n- Independently evolving features cannot be changed or released independently even though their contracts are separable.',
    detection:
        "**Evolving service-contract example (van Deursen & Seemann, Ch. 10):** A product-service interface that accumulates reads, updates, inventory changes and specialized commands can force narrow consumers and their test doubles to implement or mock unrelated operations. Inspect consumers and the change history; if the interface changes for independent feature groups and most consumers require only one part, consider coherent query/command ports or use-case-specific handlers. The book's `ICommandService<T>` refactoring is one option, not a mandate for one interface per endpoint or a generic message-handler architecture.\n\nChapter 19's example separates consumers of op1, op2 and op3 from the wider OPS contract. The recompilation effect is strongest where source declarations import unrelated operations; in dynamically typed environments, check runtime/deployment or actual consumer mocks instead of assuming the same compiler dependency. A single cohesive service interface may remain justified even with many methods.\nTrace which operations each real consumer uses and how it depends on the declaration, implementation, or package. Find unrelated contract members that compel updates, recompilation, deployment, or test doubles when they change. Verify the coupling in the project's language, build system, and deployment model: a broad interface does **not** automatically trigger recompilation in every language. Check whether splitting the contract would remove a documented change burden without introducing duplicate state or incoherent APIs. Differentiate **CC-008** (an operation cannot be honored by a legitimate implementation), **AR-017** (unintended public exposure), and **CC-053** (component-level reuse/release coupling).",
    remediation:
        'Define cohesive consumer-facing interfaces or ports around actual needs; let implementations satisfy several narrower interfaces where appropriate. Adapt existing broad APIs at clear boundaries when necessary, and preserve consistency of shared semantics. Verify reduced coupling through representative builds, mocks, and integration tests; do not introduce an interface per method by default.',
    exceptions:
        'A cohesive domain concept may legitimately have numerous methods, especially when consumers operate on the whole concept. Internal APIs with stable ownership or negligible recompilation/deployment impact may not justify segregation. Language- and framework-specific dependency behavior matters.',
    supportingPublications: ['clean-code-2e', 'dependency-injection-principles-practices-patterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'clean-code-2e',
    'dependency-injection-principles-practices-patterns',
] as const satisfies readonly SignalSetSlug[];
export default signal;
