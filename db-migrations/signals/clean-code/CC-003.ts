import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-003.md; database identity is allocated on import. */
const signal = {
    slug: 'ambiguous-output-parameters',
    name: 'Ambiguous Output Parameters',
    summary:
        'A callable mutates caller-owned arguments as an undocumented output channel, obscuring state changes at the call site.',
    source: 'ai',
    category: SignalCategoryCode.MNT,
    areas: ['api'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A function signature looks like ordinary input processing, but the implementation writes results into a mutable argument or changes its state. Callers may assume their object is read-only, and the output is discoverable only by opening the function body or reading distant documentation. The issue is **unadvertised or ambiguous mutation**, not every API that intentionally mutates an argument.',
    consequences:
        '- Callers reuse a mutated value under a false assumption, producing order-dependent failures.\n- Tests and reviews overlook an output pathway that is absent from the return type.\n- Aliasing makes it difficult to reason about which owner controls state changes.',
    detection:
        'Chapter 8 of the second edition contrasts ambiguous caller-modified output parameters with explicit returned results (or named tuples/records where supported). Distinguish a hidden result channel from explicit `out` or Go-style value-plus-error APIs that consumers understand: the author accepts the latter when narrowly and consistently used, rather than condemning all multiple return values. \nTrace the assignment and mutation paths of arguments and inspect representative call sites. Determine whether the argument is an intentionally mutable sink, whether naming/types/docs make that contract clear, and whether callers depend on the mutation. For example, `fill(buffer)` might explicitly advertise in-place output, whereas `validate(request)` unexpectedly changing `request.status` would be suspicious. **Confirm** confusion or hazardous effects; mutation alone is not sufficient. Distinguish from **RG-RT-004** (reassignment of a parameter variable) and query methods with hidden state changes.',
    remediation:
        'Prefer returning a new result when ownership and cost allow, or put an explicit mutation operation on the owning object. For required in-place APIs, use a descriptive operation and parameter name, document ownership and postconditions, and test that callers see the intended state. Do not replace a streaming or low-allocation output API with avoidable copying simply to remove an output argument.',
    exceptions:
        'Builders, buffers, iterators, native/FFI output parameters, performance-sensitive routines, and APIs with well-established mutation contracts can be clear and correct. A caller-visible `out` or `inOut` type is not automatically a defect.',
    supportingPublications: ['code-complete-2e', 'clean-code-1e', 'clean-code-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'code-complete-2e',
    'clean-code-1e',
    'clean-code-2e',
] as const satisfies readonly SignalSetSlug[];
export default signal;
