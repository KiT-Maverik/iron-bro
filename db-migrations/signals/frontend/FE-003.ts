import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Curated from signals/frontend/FE-003.md; cited article candidates require integration acceptance. */
const signal = {
    "slug": "frontend-unnecessary-global-state",
    "name": "Unnecessary Global State",
    "summary": "Local state is placed in global stores or context without justification.",
    "source": "ai",
    "category": "ARC",
    "areas": [
        "frontend"
    ],
    "architectureStyles": [],
    "languages": [],
    "frameworks": [],
    "runtimes": [],
    "ecosystems": [],
    "tools": [],
    "agentEnvironments": [],
    "problem": "A component-local or single-feature state value is moved to an application-wide store/provider without a cross-feature coordination, persistence, or ownership requirement. Unrelated consumers become capable of reading or mutating ephemeral local behavior, enlarging the dependency and update scope even when only one subtree needs the state.",
    "consequences": "Global state adds discoverability and synchronization burdens to otherwise local behavior; unrelated components can become coupled to transient UI implementation details. In stores with broad subscriptions, updates may trigger extra work, although selectors or framework batching can avoid rerenders. Tests need global setup and may leak mutable state between cases if the store is not reset.",
    "detection": "Identify a concrete global store key, context provider, singleton signal, or event channel. Trace its readers, writers, lifetime, and persistence semantics; determine which independent subtrees must coordinate on it. Inspect provider placement and state ownership in a representative user flow. Verify that the state is only relevant to one bounded subtree and could remain local without prop-drilling through unrelated layers or introducing new synchronization bugs. Do not report merely because a provider is near the app root: framework routing, authentication, caches, and feature coordination can justify wide scope.",
    "remediation": "Move feature-private state to its nearest stable common owner; where several children genuinely share it, place a provider or feature store at that subtree rather than forcing every consumer into global scope. Keep genuinely cross-route/session state and cache identity centralized. Migrate consumers incrementally and test persistence, navigation, reset behavior and synchronization before deleting the old key.",
    "exceptions": "Application-wide authentication/session, user preferences, cross-route navigation coordination, and shared server caches may require global lifetime. A localized state provider can intentionally expose a shared API to a large feature; the concern is unnecessary reach and coupling, not use of context or a store itself.",
    "supportingPublications": null,
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
