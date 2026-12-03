import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Individually tracked source: signals/dependencies/DE-007.md; IDs assigned by PostgreSQL. */
const signal = {
    slug: 'dependencies-dependency-version-fragmentation',
    name: 'Dependency Version Fragmentation',
    summary: 'Unnecessary version divergence appears across a multi-package repository.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['dependencies', 'repository'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Several packages resolve versions of the same dependency that are incompatible at a _shared runtime or contract boundary_, or maintain unnecessary divergent upgrade paths for functionality that must interoperate. Different versions on paper are not themselves a defect: version coexistence becomes consequential when callers exchange objects, schemas, plugins or runtime state that the versions interpret differently, or when maintaining separate copies creates demonstrable integration and upgrade cost.',
    consequences:
        '- A runtime may load incompatible plugin or library copies, with identity/type mismatches, duplicate singleton state or conflicting serialization contracts.\n- Cross-package updates and security patches require separate compatibility work; tests against one resolved graph can miss the combination deployed elsewhere.\n- If independent versions are fully isolated, these costs may not occur; distinguish shared-linkage failures from merely heterogeneous manifests.',
    detection:
        '1. Reconstruct the **resolved**, not just declared, dependency graph for the relevant packages and deployment units. Record versions, peer/ABI constraints, hoisting or linkage behavior, and the boundaries at which their values or public contracts meet.\n2. Identify a concrete incompatibility or costly divergent maintenance path: incompatible peer ranges, two copies of a stateful singleton, an object rejected across library versions, deserialization drift, or an upgrade blocked by conflicting transitive requirements.\n3. Confirm the mechanism with a reproducible build, representative interoperability/contract test, resolver diagnostics or an evidence-backed upgrade trace. Do not infer a problem from different major versions, a monorepo alone or a static count of copies.\n4. Check whether separate deployment artifacts, sandboxes, plugin isolation, intentional version-skew tests or a documented migration already make the divergence safe.\n\n**Boundary:** DE-009 concerns unstable resolution of a dependency graph; DE-011 concerns a costly transitive footprint; this signal concerns materially incompatible or unnecessarily costly **coexisting versions**. Chapter 21 explains diamond dependency conflicts, not a universal mandate for one-version repositories.',
    remediation:
        'Converge on a version compatible with all affected consumers when that is feasible; update constraints and lockfiles together, then verify the shared runtime and contract tests. If compatibility requires staged migration, isolate version boundaries through explicit adapters or independently deployed processes and document their lifetime. Remove duplicate copies or align peer requirements only after proving supported interoperability; do not force an unsafe single-version upgrade.',
    exceptions:
        'Different versions may be necessary for independent deployables, supported clients, framework/plugin constraints or transitional migration. Multiple copies without shared identity, state or protocol obligations can be harmless. A one-version policy is an organizational choice, not a universal correctness requirement.',
    supportingPublications: ['software-engineering-at-google'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['software-engineering-at-google'] as const satisfies readonly SignalSetSlug[];
export default signal;
