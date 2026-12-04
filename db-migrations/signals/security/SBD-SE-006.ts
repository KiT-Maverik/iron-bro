import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Security review from signals/security/SBD-SE-006.md, not a verified production incident. */
const signal = {
    slug: 'security-data-correlation-exposes-unprotected-sensitive-relationships',
    name: 'Data Correlation Exposes Unprotected Sensitive Relationships',
    summary:
        'A derived view combines individually low-sensitivity records into a sensitive relationship while retaining insufficient disclosure or retention controls.',
    source: 'ai',
    category: SignalCategoryCode.SEC,
    areas: ['data-pipelines', 'database'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'An application joins data within one system or across contexts and services and assumes the combined result has the same confidentiality requirements as its individual inputs. A public license plate may not be private, and a location or timestamp may be innocuous alone; their combination can reveal where a person was at a specific time. Similarly, a room number becomes sensitive when linked to a named hotel guest, and aggregation can expose a profile that none of its upstream sources reveals individually.\n\nThe risky decision is **propagating insufficient access, retention or disclosure controls to an identifiable derived relationship**, not generic aggregation, reuse of public data or the number of services involved. Neither microservices nor an explicit database join are prerequisites: a single-service materialized view or export can introduce the same risk.',
    consequences:
        '- Authorized consumers of separate low-risk datasets can obtain sensitive identity, location, behavioral or financial associations outside their intended policy.\n- Derived views, cache entries, analytics exports, indexes or logs may retain sensitive correlations after source contexts no longer expose them.\n- Security reviews of each source alone may miss the new disclosure introduced by their join or enrichment.',
    detection:
        "1. Map transformations that combine identities, events, timestamps, geolocation, transactions or other context-dependent values, including API projections, search results, caches, event consumers, reporting views and analytics jobs.\n2. Establish the actual confidentiality policy for **the combined relationship** and its intended viewers; a field's sensitivity cannot be inferred from a globally fixed public/private flag in isolation.\n3. Trace access checks, filtering, masking, storage/retention and onward sharing for the derived object. Compare an authorized versus unauthorized consumer's access to the meaningful joined result.\n4. Confirm a specific sensitive association is exposed beyond the approved audience or lifecycle. A theoretical possibility that public information _could_ be correlated is not enough when no reachable output, stored join or access-policy violation is shown.",
    remediation:
        'Classify derived outputs according to their combined meaning and intended purpose; implement appropriate projection, row/relationship-level authorization, data minimization, retention limits and restricted export paths. Carry source provenance and context-dependent usage restrictions into aggregation where appropriate. Test representative sensitive joins and low-privilege consumers, including stale caches or downstream copies.',
    exceptions:
        'Publicly intended correlations, approved analytics with suitable aggregation/anonymization guarantees, and authorized investigative workflows may legitimately join these inputs. This signal is not an automatic demand to hide ordinary public records or prohibit all cross-service aggregation.',
    supportingPublications: ['secure-by-design'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['secure-by-design'] as const satisfies readonly SignalSetSlug[];
export default signal;
