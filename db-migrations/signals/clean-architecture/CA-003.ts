import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'circular-component-dependencies-defeat-independent-changes',
    name: 'Circular Component Dependencies Defeat Independent Changes',
    summary:
        'A dependency cycle among components intended to remain isolated forces coordinated builds, tests, releases or edits across the entire cycle.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['repository', 'dependencies'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `Two or more **intended independent components** form a cycle of source, build, module or required release dependencies, such as \`Entities → Authorizer → Interactors → Entities\`. Although they are packaged or owned separately, they must effectively be built, tested, versioned or changed as a single unit. This is a graph-level component isolation failure, not every legal reciprocal runtime message between cohesive objects.`,
    consequences: `- A change to one component forces the rest of the strongly connected group to be validated or released in coordination.
- Focused tests unexpectedly require integrating unrelated components; dependency-aware build ordering may become impossible or circular.
- Separate ownership and independent upgrade guarantees become misleading, increasing integration friction and change risk.`,
    detection: `1. Define the **actual component boundary**: workspace, independently deployable package, plugin or a documented team-owned module. Construct a directed graph of compile/import/build/release dependencies at that granularity; do not treat ordinary runtime callbacks as imports.
2. Identify a real directed cycle (for example, with strongly connected components or a package-graph diagnostic) and list the imports/contract references that close it.
3. Test the supposed independence: can one component be built, tested or released using known versions of only its declared dependencies? Trace a representative change or task setup and identify concrete extra coordination caused by the cycle.
4. Confirm the impact and intended isolation. A small cohesive package can legitimately have internal mutual references; if the parties always ship as one unit, model that as one component rather than issuing an unconditional error.

Distinguish **CC-009** (higher-level contract directly naming a concrete derivative), **AR-018** (crossing a private/public package entrypoint), and **CI-007** (missing build orchestration). A cycle may be the shared underlying root cause; do not report each symptom as a separate finding.`,
    remediation: `Break the dependency at the smallest sound ownership boundary. If a stable consumer needs an implementation-owned capability, invert its import by defining a narrow contract on the appropriate stable side and implementing it in the other component. Alternatively, move genuinely shared concepts into a small shared component used by both, while checking that the new graph remains acyclic. If the components are inseparable by design, consolidate the deployment/ownership boundary instead of adding speculative interfaces. Verify the graph, build order, focused tests and consumer compatibility after changing dependencies.`,
    exceptions: `Recursive functions, cyclic runtime object references, synchronous service callbacks and mutually referencing files **inside one intentionally cohesive component** are not by themselves violations of this signal. Plugin protocols can support bidirectional runtime communication with one-way source dependencies. Graph cycles can be harmless when there is no promised independent build, reuse or deployment unit; avoid introducing artificial package splits purely to make a diagram look acyclic.`,
    supportingPublications: ['clean-architecture', 'dependency-injection-principles-practices-patterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'clean-architecture',
    'dependency-injection-principles-practices-patterns',
] as const satisfies readonly SignalSetSlug[];
export default signal;
