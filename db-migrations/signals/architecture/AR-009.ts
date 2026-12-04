import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'premature-abstraction',
    name: 'Premature Abstraction',
    summary:
        'Generic abstractions introduce indirection without a demonstrated variation, integration boundary or contract that justifies their cost.',
    source: 'ai',
    category: SignalCategoryCode.MNT,
    areas: ['repository'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `A generalized interface, factory, strategy registry, plugin hook or configuration layer is introduced for one stable case without demonstrated variation, isolation, compatibility or evolution needs. Consumers must navigate extra contracts and indirection for hypothetical futures, obscuring the actual behavior.

**Additional source-grounded review cases (investigate, do not report without corroboration):**

A generalized interface, factory, configuration layer or extension framework is introduced for a single stable implementation without evidence of variation, isolation or compatibility needs. Callers navigate extra contracts, adapters or indirection while the underlying policy remains unchanged. The defect is the **unnecessary cost of abstraction**, not an interface having only one current implementation: a credible external integration, replacement boundary or test seam may justify one.`,
    consequences: `- A simple behavioral change must pass through several interfaces, adapters or registrations whose purpose adds no guarantee.
- New contributors and agents must trace forwarding layers to locate the actual implementation and may extend the wrong boundary.
- A speculative generic contract can freeze inappropriate assumptions, making later genuine requirements harder to support.

- Routine changes cross interfaces, implementations, factories or configuration that do not isolate meaningful variation, increasing review and debugging effort.
- Hooks and interchangeable implementations expand the supported surface, forcing coordinated changes or compatibility work across layers.
- Speculative boundaries can obscure simpler invariants or force consumers to understand selection mechanisms that no use case needs.`,
    detection: `Find the newly added abstraction and enumerate its concrete implementations, registrations and consumers. Identify the real volatility, integration boundary, test seam or committed requirement it protects, including external plugin consumers not in the repository. Walk a representative call path to see whether the layer makes an independent decision, enforces a contract or merely delegates to one implementation. Review historical and planned changes rather than speculating that variation might someday appear. Compare the complexity of a direct implementation with the proposed abstraction: number of artifacts, configuration branches, dependency edges, observable failure modes and maintenance tasks. Confirm an actual cost or risk and a safe simplification. A single implementation, an interface keyword or a factory name by itself is not a defect. Similar-looking domain concepts may need distinct semantics; avoiding duplicate syntax is not sufficient justification to merge them.

**Additional source-grounded review cases (investigate, do not report without corroboration):**

**Accidental DRY coupling (Secure by Design, Chapter 12):** Inspect common helper packages created solely to remove similar-looking text from semantically unrelated domain concepts. If independent changes to, for example, order-number and postal-code formats now modify one shared validator or force unrelated deploys, the abstraction binds independent reasons to change. Repeated *technical mechanics* may still warrant sharing; the smell is unjustified domain coupling, not every \`Util\` class.

**Container-selection cost (van Deursen & Seemann, Ch. 12):** A third-party DI container is useful when mature registration conventions, lifetime management and verification materially simplify an evolving object graph. A small manually composed application may be easier to navigate and type-check without one. Evaluate actual complexity and team trade-offs; do not turn the book's advocacy of Pure DI for smaller systems into a categorical ban on a container, or force hand-written repetitive wiring when existing host DI already satisfies the need. A custom minimal container should not be introduced solely to avoid learning a mature library.

**Factory/algorithm selection check (van Deursen & Seemann, Ch. 6):** A UI/controller that receives a factory returning a service and then immediately calls that service may be forced to understand *two collaborator contracts* solely to select a runtime algorithm. If consumers need only a route calculation, a calculator port accepting the route specification and route type can hide an internal map of injected algorithms; compare this against the factory plus returned service before suggesting a refactor. Do **not** declare all runtime factories speculative: plugin creation, truly consumer-owned objects, business-selected variants and meaningful lifetime protocols may require them. An internal factory used only within a composition root can be inexpensive and justified.

**DI abstraction-cost check (van Deursen & Seemann, Chs. 1 and 3):** Distinguish stable deterministic libraries, short-lived values, entities, DTOs and view models from volatile resource-backed collaborators that actually need replacement or isolation. The book explicitly rejects abstracting everything: inspect the current variation, test seam and boundary contract before creating an interface or factory for each concrete class. Conversely, one implementation of a gateway interface may still be justified by database isolation or a supported alternate environment; interface count alone is not evidence.
Trace a representative call through the interface, factory, adapter, or extension mechanism. Identify its actual consumers, alternative implementations, change drivers, compatibility obligations, and isolation needs. Ask what stable contract the abstraction protects and demonstrate a current navigation, configuration, modification, or testing cost that would disappear with a simpler boundary. One implementation or a short method is only a clue—not a finding.

**Partial-boundary cost check (Chapters 24–25):** When a project creates reciprocal interfaces, one-interface-per-method adapters or future extraction packages, ask which known change or independently deployed consumer requires that separation. Chapter 24 distinguishes a full boundary, a fully designed boundary compiled into one unit, a one-way Strategy seam, and a simple Facade; their costs and guarantees differ. Chapter 25 cautions that unneeded upfront boundaries can cost more than the risk they hedge. A useful low-cost interface backed by real variability is not automatically premature.`,
    remediation: `Remove unjustified indirection and unused options in a behavior-preserving series of small changes. Prefer a direct implementation until a credible, independently changing use case appears. Keep a narrow port where it truly isolates persistence, network, platform, plugin, testing or an externally supported interface; simplify its callers and verify compatibility, wiring and tests. Do not replace one speculative framework with another helper hierarchy.

**Additional source-grounded review cases (investigate, do not report without corroboration):**

Collapse unjustified forwarding layers into the owning module or expose a smaller direct API, preserving behavior, public compatibility and test seams that have real users. Retain focused interfaces at external or volatile boundaries and defer broader extension mechanisms until the variation is specified. Leave stable standard-library and equivalent established platform facilities as direct dependencies where a new interface would only add forwarding complexity; concentrate dependency inversion at demonstrated volatile architectural boundaries. Verify callers, dependency directions, module exports and representative tests after simplifying the graph; if a public contract cannot safely be removed, deprecate it rather than deleting it blindly.

Choose the least expensive boundary that demonstrably protects required variation: direct cohesive code, a facade, a one-way port, or fully isolated deployment components. Review the decision as changes arrive, particularly when a real separation becomes expensive to postpone. Do not require an expensive full boundary just because an interface appears in a diagram.

**Design-pattern calibration:** A Factory Method, Abstract Factory, Builder, Bridge, Command object, Strategy, or Visitor can be useful for proven variation, construction constraints, command lifecycle or extensibility. They become candidates for *premature abstraction* only when current consumers and supported extension requirements do not justify the new indirection. Inspect real variants, change history and compatibility requirements; keep a meaningful interface even if it currently has one implementation. The linked design-pattern articles describe legitimate solutions, not evidence that use of the pattern is a defect.`,
    exceptions: `Single-implementation ports can be justified by genuinely unstable external dependencies, externally implemented extension points, real test seams, security boundaries, deployment ownership or promised compatibility. A small abstraction with documented immediate value may be preferable to repeated conditional logic. Do not simplify at the expense of a proven boundary.

**Additional source-grounded review cases (investigate, do not report without corroboration):**

Chapter 27 explicitly calls its four circles *schematic* and allows more layers. The author's Dependency Rule is directional, not a mandate to create four packages, seven DTO files or a separate interface for every use case. Require an actual ability to shield volatile details or a demonstrated maintainability benefit before introducing additional adapter tiers.

Chapters 23 and 25 advocate preserving useful architecture options, not implementing every possible alternate database/UI upfront. The FitNesse example deliberately did *not* build MySQL for its first year; a narrow WikiPage seam supported the eventual file-system version and optional external MySQL implementation. When considering whether to remove an interface with only one active implementation, check the **real independent storage, test or external change boundary**, but do not fabricate a portability requirement merely because someday a technology might change.

Chapter 13 describes SRP/OCP as design ideals but cautions against predicting hypothetical change before a requirement appears. One-method Strategy classes can still be useful when a *demonstrated* fine-policy variation justifies them; conversely, automatic factories, plugin registries or separate controller classes for every route need actual change/extension needs, not a general desire to maximize class count. The same source admits trade-offs and suggests improving boundaries as change arrives.
One implementation can legitimately sit behind a stable port for a third-party integration, hard security boundary, different deployment runtime, controlled test dependency or planned migration with concrete evidence. Explicitly required extensibility may justify an abstraction before a second consumer exists. A small readable wrapper that enforces validation or ownership is not necessarily speculative.

An abstraction can be warranted before multiple implementations exist when a documented requirement, replacement boundary, plugin contract, security policy, test seam or compatibility guarantee calls for it. Public extension APIs may intentionally support implementations not yet present in the repository. Lack of current variation is an investigation cue, not proof of poor design.`,
    supportingPublications: [
        'secure-by-design',
        'clean-code-1e',
        'clean-code-2e',
        'clean-architecture',
        'a-philosophy-of-software-design',
        'dependency-injection-principles-practices-patterns',
        'agent05-refactoring-design-patterns-factory-method-1lqlgvj',
        'refactoring-guru-design-patterns-abstract-factory',
        'refactoring-guru-design-patterns-builder',
        'refactoring-guru-design-patterns-bridge',
        'refactoring-guru-design-patterns-command',
        'refactoring-guru-design-patterns-strategy',
        'refactoring-guru-design-patterns-visitor',
        'code-complete-2e',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'secure-by-design',
    'clean-code-1e',
    'clean-code-2e',
    'clean-architecture',
    'a-philosophy-of-software-design',
    'dependency-injection-principles-practices-patterns',
    'code-complete-2e',
] as const satisfies readonly SignalSetSlug[];
export default signal;
