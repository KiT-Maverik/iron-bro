import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'hidden-cross-boundary-change-dependency',
    name: 'Hidden Cross-Boundary Change Dependency',
    summary:
        'Modules meant to evolve independently repeatedly require coordinated edits because an implicit shared assumption or contract is not localized or made explicit.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['repository'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `Two or more modules, subsystems or architectural layers that are supposed to support independent changes repeatedly need coordinated edits for the _same underlying contract or feature variation_, yet their actual dependency is not visible through the intended module interfaces. The implicit knowledge may be duplicated in different implementations, embedded in command dispatch or persisted formats, or shared through an undocumented protocol. Maintaining one side without discovering the other can leave incompatible behavior.

The signal concerns an **evidenced missing or misplaced change boundary**. It is not a prohibition on changing several files in one commit, a claim that all temporal coupling is harmful, or a requirement that independently deployed services never coordinate.`,
    consequences: `- A localized change unexpectedly requires edits in components that appear unrelated by imports or declared architecture.
- Maintainers or agents can miss an implicit counterpart, introducing stale behavior, incompatible representations or regression failures.
- Unanticipated change fan-out increases review, testing and coordination cost; repeated cross-boundary revisions may indicate architecture drifting from its intended independence.`,
    detection: `**Ownership and change-weight context (Tornhill, Chapters 12–14):** After _proving_ a hidden cross-boundary change obligation in code, inspect whether its frequently co-changing parts are maintained by independently coordinated groups and whether the associated diffs are substantive. Chapter 12's \`AbstractEntityPersister\` example combines a hotspot with same-day cross-module edits and then corrects an author-identity alias before interpreting module ownership (pp. 140–144). Chapter 13's fractal-figures diagrams distinguish one principal contributor, balanced ownership and many minor contributors (pp. 150–152), but _author counts are not a code defect_. Chapter 14 combines coupling with added/deleted line counts to prioritize substantial evolving dependencies over small required edits, while treating shrinking files as possible improvement (pp. 169–171). Repository history can prioritize a confirmed dependency; it cannot prove current expertise, individual productivity, causal direction, or an organizational failure without further context. Avoid extracting personal conclusions about named contributors from commit history.

1. **Define the intended boundary.** Identify components or layers that the architecture expects to evolve independently (such as separate data-processing stages, adapters and application dispatch, or stable public contracts versus internal representations). Check actual contracts and ownership rather than assuming folder boundaries are architectural boundaries.
2. **Find repeated co-changes.** Inspect Git history over a meaningful period to identify pairs or groups edited together for multiple substantive changes. Inspect the actual shared diffs and change requests; a co-change percentage, sum-of-coupling score, or clustered diagram alone is only a lead. If teams commit features across several commits, also inspect logical change sets rather than treating one commit as the only possible unit. Account for renames, bulk formatting, generated files, commit practices and limited history.
3. **Demonstrate an implicit mechanism.** Trace a shared rule, format, argument table, protocol assumption, matching duplicated behavior or missing boundary that makes a change in A require a corresponding edit in B. Check for real dependency relationships even when there is no source-level import edge. Confirm that failure to update one side could plausibly violate an intended behavior or impose meaningful unnecessary maintenance cost.
4. **Differentiate legitimate coupling.** Unit tests commonly change with the behavior they verify; compatible producer/consumer contracts, deliberate coordinated schema evolution and cross-cutting security changes can also require co-changes. Check whether the relationship is already represented by a stable, appropriate public contract and whether coordinated edits are actually disproportionate.
5. **Check trends and impact.** Compare periods to see whether new, architecturally surprising relationships are accumulating. Separate statistical association from causal direction: co-changes do **not** prove which module forced the other to change, a defect rate, or the probability of a future break.

Tornhill's Code Maat example finds \`core.clj\` and \`app.clj\` repeatedly changing because command-line argument knowledge was spread between the CLI and dispatch logic (Chapter 8, pp. 79–81). Chapter 7 contrasts this with expected unit/test co-changes and potentially legitimate producer/consumer dependencies (pp. 75–76). Chapter 10 examines cross-filter and cross-layer coupling against the architecture's **own** intended separation, not a universal choice of design pattern (pp. 109–116). These are methodological examples; they are not findings about a review target without corresponding repository evidence.`,
    remediation: `Localize the varying concept in a coherent owner or contract, make the dependency explicit, derive one representation from a canonical source, or introduce a stable boundary that prevents routine internal changes from leaking. Where an existing architectural assumption is unrealistic, revise and document the contract rather than adding artificial indirection. Preserve legitimate producer/consumer roles and validate compatible version changes.

Prioritize by actual edit fan-out and regression exposure; use representative before/after changes and relevant tests to verify that the revised structure reduces unnecessary coordinated changes. A shared abstraction is justified by the **same knowledge and change driver**, not merely similar-looking code.`,
    exceptions: `- Multiple authors or independent teams can collaborate effectively around a well-defined interface. A developer's departure, minor contribution, or apparent module ownership percentage does not establish a hidden dependency; do not infer a person's current knowledge or competence from Git alone.

- A unit and its tests, generated derivatives, documentation and implementation may appropriately change together; higher code/test coupling is not itself a defect.
- A deliberately versioned protocol or data migration can require coordinated updates while maintaining sound boundaries.
- A cohesive monolith or a single-release package may intentionally couple some internal modules.
- Unrelated changes grouped into one commit, bulk migration, team ownership patterns, a short observation window or incomplete rename history can produce misleading correlation.
- A newly discovered coupling may be structurally sound; if no specific unnecessary shared assumption or risky change obligation can be established, report an investigative lead only.

**Catalog boundaries:** RG-CS-012 (Shotgun Surgery, open PR #30) focuses on _one scattered policy implemented across many modules_. AR-015 focuses on multiple independently writable sources for the _same fact_. CC-052 (Clean Code 2nd-edition branch, subsequently merged into its parent PR #31) requires _independent release units and repeated release coordination_. This signal specifically diagnoses an **implicit architectural change obligation** even where no duplicated business policy or independent release process exists. Do not issue multiple reports for one demonstrated root cause.`,
    supportingPublications: ['your-code-as-a-crime-scene'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['your-code-as-a-crime-scene'] as const satisfies readonly SignalSetSlug[];
export default signal;
