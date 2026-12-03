import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'declared-architectural-boundary-bypassed-by-backchannel-dependencies',
    name: 'Declared Architectural Boundary Bypassed by Backchannel Dependencies',
    summary:
        'Consumers use a declared boundary yet also reach directly into the implementation behind it, defeating a real change, ownership or isolation guarantee.',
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
    problem: `A component is intended to communicate with another component only through a documented, stable contract, service port or facade, but some of its production paths also import, instantiate, mutate or invoke the **implementation behind that boundary**. These backchannels give consumers knowledge of replaceable internal details and make the declared separation unreliable. A direct import can be through a _publicly exported_ implementation class: the problem is violating a **real intentional ownership and change boundary**, not necessarily importing a private file.

In the source's partial-boundary diagram, a \`Client\` calls \`ServiceBoundary\`, implemented by \`ServiceImpl\`, but an additional direct dependency from \`Client\` to \`ServiceImpl\` can silently remove the protection promised by the interface.`,
    consequences: `- Implementation changes can require editing or rebuilding consumers that should depend only on the boundary contract.
- The abstraction becomes misleading: tests using a fake port may miss bypass paths, and implementation swaps require unexpected client migration.
- A partial boundary intended to preserve a future extraction option becomes progressively harder to separate as direct cross-links accumulate.`,
    detection: `1. Establish the **intended boundary** from an application contract, package ownership rules, architectural decisions, documented plugin API or active implementation-switching requirement. Identify the sanctioned ports/facades and the implementation components they protect.
2. Follow source imports, construction, service locators, type annotations and execution paths for a representative consumer. Identify at least one actual direct backchannel that crosses the _same_ boundary outside its declared contract. A public export is not proof of permission to bypass the contractual boundary.
3. Confirm consequential coupling: does the consumer rely on an implementation-only method, field, concrete subtype or lifecycle? Would an announced implementation change, stub replacement or component extraction force edits outside the boundary? Distinguish benign initialization by an authorized composition root.
4. Verify the boundary still serves a supported purpose. An intentionally merged application or a facade used solely for readability may not promise implementation independence. Do not infer an error from a diagrammatic arrow or an occasional direct call alone.

Distinguish **AR-018** (a _private-file_ import bypasses a package's supported public entrypoint), **CC-009** (the shared/higher-level **base itself** names concrete derivatives), **CA-003** (cycles among independently released components), and **CA-001** (a consumer unnecessarily depends on unused provider capabilities). Report **one primary root cause** if the same import matches more than one entry.

**Component bypass test (Chapter 34):** follow a real web/HTTP controller intended to call a domain-facing \`OrdersService\` or \`OrdersComponent\`. Check whether it directly imports or injects \`OrdersRepository\`/\`JdbcOrdersRepository\` and performs a supported use-case operation without passing through the intended authorization/validation or business-rule owner. Confirm an explicit policy boundary, a specific skipped decision or other consequential change isolation loss; a lower-level import may still form an acyclic graph. A deliberately approved CQRS read model can legitimately access a separate query projection without bypassing required access policy.`,
    remediation: `Route the consumer's needed operation through the existing sanctioned contract, or add the _smallest justified_ operation to that contract if the capability legitimately belongs there. Move implementation selection and lifecycle wiring to the composition boundary; keep direct concrete references there when necessary. Remove or restrict unintended cross-boundary imports and provide architecture/import tests or package entrypoint rules when the independent boundary matters. Verify focused tests with a substitutable implementation and test the real wiring separately.

If the promised isolation no longer has value, simplify or retire the partial boundary deliberately rather than preserving a facade that falsely implies replaceability. Do not build a full reciprocal two-way boundary without evidence that its maintenance/release cost is justified.

Where the direct repository access bypasses a required business or authorization contract, route that operation through the domain-facing service/component, or formally design a separate read path with its own necessary authorization and invariants. Limit exported implementation APIs and enforce the chosen architecture through compiler/module visibility, supported export maps or targeted checks instead of treating a diagram as enforcement.`,
    exceptions: `A deliberately transparent facade may be only a convenience entrypoint and may not promise separate ownership or implementation substitution. Internal implementation modules within one cohesive, jointly released component can reference one another directly. Composition roots, plugin loaders and integration tests may legitimately know concrete implementations. Framework-generated imports or a static-language recompilation requirement alone do not establish harm without confirming actual dependencies and change costs.`,
    supportingPublications: ['clean-architecture'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-architecture'] as const satisfies readonly SignalSetSlug[];
export default signal;
