import type { PublishedSignalSeed } from '../../../../types.js';
import { SignalCategoryCode } from '../../../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../../../signal-sets/index.js';

/** Reviewed source: signals/refactoring-guru/design-patterns/structural/inconsistent-composite-tree-semantics.md; historical RG-DP-005 remains provenance only. */
const signal = {
    slug: 'refactoring-guru-inconsistent-composite-tree-semantics',
    name: 'Inconsistent Composite Tree Semantics',
    summary:
        'Repeated leaf/container dispatch produces inconsistent results for an operation intended to apply uniformly across a tree.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['cross-cutting'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A tree-like model has an operation defined for both individual elements and groups, but every client manually distinguishes leaf and container variants, reimplements recursion or omits a node category. For example, several report exporters separately walk nested sections and disagree on whether hidden leaf items contribute to totals. Repeated pattern matching is a lead, but a defect requires conflicting semantics or a concrete maintenance risk. The smell requires genuinely shared tree semantics, not simply use of a recursive data structure.',
    consequences:
        'New node kinds require coordinated updates across callers; totals, visibility and permissions diverge across traversal implementations; forgotten branches silently omit part of the tree. Recursive invariants are difficult to enforce consistently.',
    detection:
        'Inventory concrete node kinds and call sites that perform the same operation across the hierarchy. Compare recursion, default behavior, cycle handling and error policies, looking for an actual inconsistent result, a missing node kind or an evidenced repeated change requirement. Where exhaustive matching is intentional and has one canonical owner, do not report a problem solely because leaves and containers are distinguished. Different operations may require deliberately different traversal orders; those are not necessarily duplicates. Cross-check `RG-CS-008` (switch statements) and `RG-CS-014` (duplicate code) and report only the underlying defect.',
    remediation:
        'When leaf and composite nodes share a truthful contract, move uniform operations to a **Composite** interface or one dedicated traversal function. Represent container-only operations separately; do not force `addChild` onto leaves if it creates invalid methods. Define cycle, ordering and empty-node behavior and regression-test nested structures and new node kinds. A discriminated-union visitor may be simpler than a class hierarchy.',
    exceptions:
        'A fixed small tree with one clear traversal may not need a Composite abstraction. Some node kinds intentionally support different capabilities, and explicit exhaustive matching can be safer than pretending all nodes share operations.',
    supportingPublications: ['refactoring-guru-design-patterns-composite'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
