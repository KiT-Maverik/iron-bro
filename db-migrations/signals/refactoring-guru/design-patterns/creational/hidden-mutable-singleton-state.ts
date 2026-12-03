import type { PublishedSignalSeed } from '../../../../types.js';
import { SignalCategoryCode } from '../../../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../../../signal-sets/index.js';

/** Reviewed source: signals/refactoring-guru/design-patterns/creational/hidden-mutable-singleton-state.md; historical RG-DP-001 remains provenance only. */
const signal = {
    slug: 'refactoring-guru-hidden-mutable-singleton-state',
    name: 'Hidden Mutable Singleton State',
    summary:
        'Globally reachable mutable instance state makes operations depend on call order, request context or test execution history.',
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['cross-cutting'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "A process-wide singleton holds mutable per-request, per-tenant or per-operation data, and unrelated callers read or modify that instance without explicit ownership. Example: a `SessionManager.getInstance()` stores the current user and a background job accidentally observes another request's user. Global access alone is not sufficient; a shared immutable configuration object has a different risk profile.",
    consequences:
        'Results depend on initialization and execution order; parallel requests or tests interfere; local reasoning and dependency substitution become difficult. In a multi-tenant service, leaking request-specific data across tenants can become a correctness and security issue.',
    detection:
        "Find static instance accessors and module-level shared objects, then inspect mutable fields and their writers and readers. Trace whether the instance is process-, worker-, request- or session-scoped, including async callbacks and any context propagation mechanism. Follow writes across an `await`, concurrent request, background job or independent test. Reproduce two interleaved callers where state is contractually isolated and one observes the other's values. Report when one consumer can observe or alter another consumer's state contrary to the contract, not just because a singleton accessor exists. Compare with `AR-015` (multiple sources of truth) and `RG-RT-016` (hidden call-time inputs). Use `RG-RT-016` when the issue is only an implicit parameter; use `FE-003` for unnecessary application-wide UI state that has not caused shared-state interference; use this signal when scope-wide mutable sharing creates interference. Report one root cause.",
    remediation:
        'Separate immutable application-wide services from request-specific state. Inject the shared service through an explicit constructor or function boundary and pass call-specific data as arguments or scope it to a request. If only one instance is required for an external resource, keep controlled single ownership without making its mutable data a global scratchpad. When replacing a global accessor, check downstream callers, async execution scope and teardown so a refactor does not inadvertently duplicate scarce resources. Add parallel-request and independent-test cases; confirm resource lifecycle and serialization boundaries.',
    exceptions:
        'Stateless services, immutable registries, intentionally global read-only configuration and carefully synchronized caches can be legitimate. A dependency-injection container might manage singleton lifetime correctly when state is truly application-wide; do not demand per-request instantiation without a state-leak risk.',
    supportingPublications: ['refactoring-guru-design-patterns-singleton'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
