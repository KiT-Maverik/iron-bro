import type { PublishedSignalSeed } from '../../../../types.js';
import { SignalCategoryCode } from '../../../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../../../signal-sets/index.js';

/** Reviewed source: signals/refactoring-guru/refactoring-techniques/organizing-data/unnecessary-reference-lifecycle-for-values.md; historical RG-RT-007 remains provenance only. */
const signal = {
    slug: 'refactoring-guru-unnecessary-reference-lifecycle-for-values',
    name: 'Unnecessary Reference Lifecycle for Values',
    summary: 'Value-like data requires shared-identity infrastructure without a domain need.',
    source: 'ai',
    category: SignalCategoryCode.MNT,
    areas: ['cross-cutting'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A concept whose instances are interchangeable by **value** is modeled as a shared mutable identity with lookup registries, lifecycle management or synchronization that its domain does not require. For example, every small immutable coordinate object must be registered and reused by instance identity despite operations depending only on its coordinates.',
    consequences: 'Unnecessary ownership and synchronization complicate concurrency, testing and data flow.',
    detection:
        'Inspect equality, mutation and lifecycle requirements for a candidate class. Check whether two separately constructed objects with the same fields should behave identically everywhere and whether observers or persistence depend on object identity. Identify actual costs of shared registration, invalidation or synchronization; merely using references in a reference-based language is not a defect.',
    remediation:
        'Apply **Change Reference to Value** when equality is domain-value equality and no supported behavior depends on unique identity. Make value objects immutable or copy-on-write as appropriate, implement consistent equality and hashing, and remove redundant registries or reference tracking. Verify use as map/set keys, serialized forms, memory costs and call-site semantics.',
    exceptions:
        'Entities, identity-aware caches, mutable shared resources and lifecycle-bound handles need reference semantics. Large values may also be intentionally shared for performance even if logically immutable; benchmark before introducing excessive copies.',
    supportingPublications: ['refactoring-guru-change-reference-to-value'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
