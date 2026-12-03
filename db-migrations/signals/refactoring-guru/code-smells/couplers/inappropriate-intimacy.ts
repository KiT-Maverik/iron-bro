import type { PublishedSignalSeed } from '../../../../types.js';
import { SignalCategoryCode } from '../../../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../../../signal-sets/index.js';

/** Reviewed source: signals/refactoring-guru/code-smells/couplers/inappropriate-intimacy.md; historical RG-CS-020 remains provenance only. */
const signal = {
    slug: 'refactoring-guru-inappropriate-intimacy',
    name: 'Inappropriate Intimacy',
    summary: "Two classes or modules depend on each other's internals instead of a deliberate and stable contract.",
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
        "Classes are coupled to each other's internal fields, helper methods, object graph or mutation sequence rather than to intended public behavior. Convenience-driven friend access, shared mutable state or a bidirectional relationship can make each implementation responsible for the other's details. Inheritance can also expose inappropriate parent internals to a subclass. This concerns *depth of knowledge and change propagation*, not simply two classes collaborating often.",
    consequences:
        'A private representation change in one class forces edits or regressions in the other, even when the public behavior is unchanged. Bidirectional ownership can make initialization, mutation and teardown order brittle; testing either side may require constructing the other, and reuse outside the pair becomes harder.',
    detection:
        "1. Identify concrete internal dependencies: direct reads or writes of another class's internal state, reliance on undocumented ordering, back-references, protected hooks or bypassed validation. Inspect both directions of the dependency, not just import counts.\n2. Test a realistic internal change: would replacing one class's storage layout require edits in its collaborator? For example, a billing service that writes `order.lineItems` and then manually updates `order.total` may violate the order's invariant; a billing service invoking `order.addLineItem()` through a supported contract does not.\n3. Establish ownership and intended boundaries. Some framework internals, tightly scoped implementation partners and deliberately shared modules allow more intimate access; a mutual association alone does not prove a defect. Separate this from **Feature Envy** (RG-CS-019), which centers on one misplaced operation, and **AR-018**, which specifically addresses imports crossing package API boundaries. One dependency violation should produce one actionable finding, not all three.",
    remediation:
        "Apply **Move Method** or **Move Field** when a behavior or state element is genuinely owned by the other class; verify that no remaining users need its old location. **Extract Class** can create a new owner for shared responsibilities, while **Hide Delegate** can expose a stable operation without exposing nested collaborators. When mutual references do not express real bidirectional semantics, **Change Bidirectional Association to Unidirectional** reduces lifecycle coupling. Refactoring.Guru also lists **Replace Delegation with Inheritance** for an over-delegating subclass/superclass relationship: consider it only if the wrapper genuinely satisfies the entire delegate contract, has no conflicting parent and delegation provides no independent benefit. This is the *opposite* direction from replacing unjustified inheritance with delegation; select based on actual substitutability and coupling, not a blanket preference for either. Protect external contracts, initialization and mutation invariants with tests.\n\nIf a subclass depends on parent internals solely for code reuse and is not substitutable for its base type, **Replace Inheritance with Delegation** can make collaboration explicit and narrow the surface. Confirm lifecycle, protected hooks and client contracts; genuine framework subtypes may appropriately retain inheritance.\n\n**Pattern alternatives:** A **Mediator** can move concrete peer-to-peer coordination behind an explicit interaction contract when many participants know one another's internal workflows; a focused **Facade** limits clients' required subsystem knowledge. An **Iterator** can hide collection traversal details when callers currently depend on an internal representation. Each is appropriate only if the dependency boundary is real; adding wrappers around already stable public contracts is not a remedy.",
    exceptions:
        'ORM relations, entity aggregates, framework-internal collaborators and a deliberately private module may require coordinated state access. Thin but stable interfaces can be sufficient; extracting services and adapters without a real dependency problem only increases indirection. An explicit contract that permits shared mutation is different from relying on accidental representation details.',
    supportingPublications: [
        'refactoring-guru-smells-inappropriate-intimacy',
        'refactoring-guru-move-field',
        'refactoring-guru-replace-inheritance-with-delegation',
        'refactoring-guru-replace-delegation-with-inheritance',
        'a-philosophy-of-software-design',
        'refactoring-guru-design-patterns-mediator',
        'refactoring-guru-design-patterns-facade',
        'refactoring-guru-design-patterns-iterator',
        'code-complete-2e',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['code-complete-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
