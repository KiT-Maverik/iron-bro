import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/software-engineering-google/SEG-001.md (original ID SEG-001). */
const signal = {
    slug: 'reliance-on-unspecified-observable-behavior',
    name: 'Reliance on Unspecified Observable Behavior',
    summary:
        "A consumer assumes a stable ordering or other observable behavior that its dependency's contract does not guarantee.",
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['api'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "Production logic depends on an observable implementation detail—such as a hash collection's iteration order or an undocumented serialization sequence—as though the owning API promises it. The code may appear reliable against today's runtime or library version, but the behavior is outside the relevant contract. The issue is the **consumer's unsupported assumption**, not the mere existence of undocumented behavior in a provider.",
    consequences:
        '- A compatible dependency, runtime or infrastructure change can alter output, invalidate tests, or silently change application behavior.\n- Unstated dependencies may propagate into downstream consumers or persisted outputs, making later upgrades unexpectedly expensive.',
    detection:
        '1. Identify a behavior on which correctness or compatibility actually depends: output ordering, identity, default values, traversal sequence, or another consumer-visible property.\n2. Trace that behavior to its owner and check the language specification, dependency documentation, stable interface contract and test expectations. Determine whether the property is guaranteed or is an observed accident of the current implementation.\n3. Follow the value to the decision or externally consumed output. For example, unordered map iteration is suspicious when used to assign ranking, determine the first winner, or serialize a result that callers require to be stable; it is not suspicious when order is irrelevant.\n4. Where safe, vary the iteration order or supported implementation to demonstrate the dependency. Do not flag merely because an unordered collection occurs in source, or assume every external caller relies on its order.\n\nDistinguish API-002 (unstable pagination under a pagination contract), API-010 (an actual breaking public API change) and general test nondeterminism. Report the most specific causal issue once.',
    remediation:
        "Encode required semantics explicitly: choose a contractually ordered structure, sort using an appropriate stable key, define a deterministic tie-breaker, or remove the caller's unnecessary ordering assumption. Where externally visible compatibility already exists, assess consumers and migration before changing the provider's behavior. Add a test that exercises the _required contract_, not today's accidental implementation order.",
    exceptions:
        "Unspecified behavior is harmless when no consequential consumer assumes it. Some languages and APIs expressly guarantee insertion or iteration order; verify the _actual_ contract rather than treating every map or set as unordered. Short-lived one-off tooling, intentionally randomized behavior and controlled environments may accept narrowly scoped risks. Hyrum's Law warns about implicit dependencies but does not prove one in any particular repository.",
    supportingPublications: ['software-engineering-at-google'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['software-engineering-at-google'] as const satisfies readonly SignalSetSlug[];
export default signal;
