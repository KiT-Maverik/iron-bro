import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Edited and classified from signals/api/API-016.md; frozen source remains intact. */
const signal = {
    slug: 'undocumented-server-rewrite-of-client-owned-fields',
    name: 'Undocumented Server Rewrite of Client-Owned Fields',
    summary: 'A resource API silently changes client-owned field values under undocumented normalization or defaults.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['api', 'backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'After a client writes a field declared client-owned, the service silently substitutes a different value or format according to private, inconsistent or changing rules, while continuing to present the field as fully client-controlled.',
    consequences:
        '- Declarative clients repeatedly try to reconcile the reported value with their desired state, sometimes indefinitely.\n- Clients misinterpret stored configuration or overwrite meaningful differences after round trips.',
    detection:
        '- Compare documented ownership/defaulting/normalization contracts with a create/update and subsequent read; use multiple semantically equivalent and non-equivalent values.\n- Determine whether transformations are stable, intentional, discoverable, and accepted by clients, or whether server-owned/effective values are separately represented.\n- Do not treat intentional canonicalization (such as normalized email or UUID) as a defect when equivalence rules are documented and maintained.',
    remediation:
        '- Honor client-owned values unless a documented canonical normalization applies; expose effective/server-owned values separately where appropriate.\n- Document predictable normalization and defaulting, validate invalid values explicitly, and add round-trip tests for desired-versus-observed state.',
    exceptions:
        '- Documented case folding, standardized timestamp representations, service-generated identifiers and explicit server-managed fields are legitimate.',
    supportingPublications: ['google-aip-129'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-google'] as const satisfies readonly SignalSetSlug[];
export default signal;
