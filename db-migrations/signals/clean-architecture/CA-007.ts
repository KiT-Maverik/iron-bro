import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'application-use-cases-obscured-by-framework-centric-organization',
    name: 'Application Use Cases Obscured by Framework-Centric Organization',
    summary:
        'Core application capabilities cannot be located or reasoned about from domain concepts because their entry points and policies are buried in framework or delivery-layer structure.',
    source: 'ai',
    category: SignalCategoryCode.MNT,
    areas: ['repository'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `In a system with identifiable domain capabilities, a maintainer cannot locate the application-owned **use cases**, their business contracts or their tests by following the domain terminology or established navigation paths. Important operations are dispersed through transport routes, framework lifecycle callbacks, persistence adapters or generic controllers with no discoverable domain-facing owner. The problem is **consequential loss of domain/use-case discoverability**, not a repo's use of framework-standard directories or a preference for any particular folder naming convention.

For example, an order approval workflow may exist only as coordinated snippets in route hooks, UI handlers and ORM callbacks, with no clear application operation to inspect when the approval rule changes.`,
    consequences: `- A domain policy change requires finding and coordinating several unrelated framework-specific entry points, increasing the likelihood of missing one relevant path.
- New maintainers and AI reviewers may mistake transport adapters or persistence records for authoritative business-rule implementations.
- It becomes difficult to identify one use case's contract, coverage and alternate callers; framework migrations can touch domain decisions that should have remained stable.`,
    detection: `1. Choose several **real, named use cases** from product requirements, domain documentation, user flows or supported APIs. Starting at normal repository entry points and documentation, ask where each use case's policy, inputs, outputs and focused tests are owned.
2. Trace each use case through routes, handlers, services, database callbacks and event consumers. Determine whether a coherent domain-facing owner or a reliable navigation/index path exists, even when implementation crosses files.
3. Show concrete harm: repeated searches to locate a rule, conflicting implementations in different delivery channels, a change spanning irrelevant framework modules, or focused tests that can only run with application/bootstrap infrastructure.
4. Confirm that the issue is missing **use-case visibility or ownership** rather than merely unfamiliar naming. Feature folders, framework-required route trees, generated navigation indexes and small cohesive apps can all make use cases easy to discover without an architecture redesign.

Distinguish **AR-004** (unjustified departure from stack conventions), **AR-005** (independent responsibilities entangled inside an implementation), **TE-006** (focused behavior difficult to exercise because of design), and **CC-009** (a specific reversed dependency direction). Prefer one signal for one root cause; use CA-007 only where the **discoverability/ownership** defect is independently demonstrable.

**Domain navigability comparison (Chapter 34):** select a real use case, such as viewing orders, and compare the effort required to discover its supported controller, decision policy and data contract in technical-bucket (\`web\`/\`service\`/\`repository\`) versus feature/component arrangements. The author contrasts package by layer, package by feature, ports and adapters, and package by component, but does not show a universal winning layout. Confirm a real discoverability/ownership problem before proposing any migration.`,
    remediation: `Establish a navigable, intentional map from product/domain terms to use-case operations: focused application modules, feature-based packages, coherent contracts or an index linked to maintained implementations. Keep delivery-specific handlers and framework lifecycle code as discoverable adapters, not the sole hidden owners of domain rules. Where change history supports it, consolidate duplicated use-case policy behind a domain-facing operation and test the supported entry paths. Preserve framework-mandated file locations and public routes; a clear pointer or small application service may be enough without wholesale reorganization.

When domain capabilities are demonstrably hard to find, make their owning component or use case discoverable through coherent feature/module contracts or maintained navigation. Keep adapter classes where the framework requires them and use suitable language-level visibility for actual ownership boundaries; a feature directory without enforcement is not a fix for unauthorized cross-component imports.`,
    exceptions: `A simple CRUD endpoint, throwaway prototype, tightly scoped serverless function or framework-native app may already make its purpose unmistakable through routes and filenames. Some systems use externally defined schemas, generated clients or feature indexes as their authoritative use-case navigation layer. Do not require a top-level \`use-cases\` directory, onion/hexagonal architecture, or arbitrary object abstractions solely because a book favors a use-case-centered mental model.`,
    supportingPublications: ['clean-architecture'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-architecture'] as const satisfies readonly SignalSetSlug[];
export default signal;
