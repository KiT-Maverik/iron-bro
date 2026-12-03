import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-049.md; database identity is allocated on import. */
const signal = {
    slug: 'protocol-implementation-breaks-a-shared-client-contract',
    name: 'Protocol Implementation Breaks a Shared Client Contract',
    summary:
        'One provider of a shared service or interface silently violates agreed observable semantics, forcing consumers to special-case an ostensibly interchangeable implementation.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['api'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Several implementations are deliberately interchangeable behind a legitimate shared protocol or service interface, yet one provider silently changes required input fields, interpretations, error semantics or postconditions. Chapter 19\'s taxi-aggregator example describes dispatch services agreeing on a request with a destination field while one partner uses the shortened field name "dest". The aggregator must now special-case a provider that claimed the common protocol. The failure is **behavioral interoperability despite a valid shared contract**, not a class hierarchy that should never have existed.',
    consequences:
        '- Consumers accumulate provider-name branches and undocumented request transformations instead of relying on the agreed shared contract.\n- A compliant implementation can pass integration checks while another supposedly compatible provider fails on the same supported request.\n- Provider changes, acquisitions or rebranding can invalidate brittle domain-level special cases.',
    detection:
        "Identify an explicitly shared protocol, API contract or interface and at least two purportedly compatible providers. Compare required request fields, preconditions, failure behavior and observable postconditions against the authoritative specification. Reproduce a legitimate operation that succeeds for one conforming implementation but fails for another, or find a provider-specific branch whose sole purpose is masking a broken common contract. For the taxi example, identify why the destination field must be renamed only for one company. Check whether the difference is intentional, versioned or announced as a distinct protocol.\n\n**Deduplication boundary:** The mutable Square/Rectangle inheritance example in this same chapter is already substantively covered by **RG-CS-007 Refused Bequest** (PR #30), including broken base-type postconditions. Do not report CC-049 for that example. Prefer RG-CS-007 or CC-008 for a false type hierarchy or inappropriate inherited capability. CC-005 covers an individual API failing its advertised behavior absent a multi-provider interoperability issue; CC-031 covers vendor-type leakage. Report one most-specific demonstrated root cause.\n\n**TypeScript method-override soundness check (Effective TypeScript, Item 48):** a subclass may declare an override that accepts a **narrower** parameter type than the base class while TypeScript's method compatibility permits the override. The source's base method accepts `number | string`, but a subtype implementation only handles `number` and calls `toFixed()`; a caller through the base type can pass a string and crash. Trace actual base-typed callers and verify that a supported input violates the provider's promised behavior before reporting. Narrowing accepted arguments is not safe substitutability. Distinguish that specific interface violation from TY-023 (unchecked lookups) and TY-018 (stale property checks); do not issue all three for one root cause.",
    remediation:
        'Make the provider implementation conform to the common contract where possible. If an external provider cannot change, isolate its divergence in one explicit adapter or versioned capability negotiation at the provider boundary, rather than scattering provider-name conditions through business code. Add shared protocol contract checks against every supported provider, including representative positive, negative and error-path cases. When supported providers really do expose different semantics, narrow or version the advertised common contract instead of promising false substitutability.',
    exceptions:
        "Chapter 19's Taxi Aggregator example deliberately presents a provider that violates the expected wire contract, **not** a new justification for reporting every provider-specific integration layer. If a versioned adapter intentionally translates a vendor's distinct request representation and meets the application-level contract, do not report this signal merely because the adapter knows the vendor's field names.\n\nIntentionally different API versions, negotiated capabilities, vendor-specific authentication and documented adapters may legitimately require per-provider logic. A shared business contract can remain correct despite different wire formats when the adapter reliably translates them. Internal implementation differences alone are not a finding. This signal is not for inheritance chosen merely for code reuse, unused inherited methods or an explicitly unsupported subtype operation; use RG-CS-007 or CC-008 instead.",
    supportingPublications: ['clean-code-2e', 'effective-typescript-2e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-code-2e', 'effective-typescript-2e'] as const satisfies readonly SignalSetSlug[];
export default signal;
