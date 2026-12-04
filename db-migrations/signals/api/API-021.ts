import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Typed editorial review of signals/api/API-021.md; no database-generated identities. */
const signal = {
    slug: 'expired-resource-remains-active-across-api-operations',
    name: 'Expired Resource Remains Active Across API Operations',
    summary:
        'An API continues treating a resource as active after an expiry time that its contract says must disable access or use.',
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
        'A resource, credential, reservation or temporary grant has an explicit expiration or TTL contract, but one or more API read, use or mutation paths ignore the expiration boundary and continue to authorize or operate on expired state.',
    consequences:
        '- Expired tokens, access grants or reservations may continue to have unintended effects.\n- Clients observe inconsistent resource availability depending on endpoint or worker path.',
    detection:
        '- Identify a resource whose expiry is a genuine contract invariant and how relative TTL is converted into an absolute expiry timestamp.\n- Create a controlled expiring resource and exercise affected operations before and after the cutoff, including direct API calls, background workers, cache hits and delayed queues. Check timezone, clock skew and documented grace periods.\n- Inspect whether enforcement exists in a trusted common layer; a stored `expire_time` field alone does not prove expiry must make the resource immediately inaccessible.',
    remediation:
        "- Enforce the intended expiry invariant consistently at the operation's trust boundary, using a clear timestamp/time source and any documented grace period.\n- Invalidate or recheck caches, queued work and credentials as needed; do not rely solely on eventual cleanup of expired database rows.",
    exceptions:
        '- Expiry can mean scheduled cleanup or display freshness rather than authorization invalidation; an explicit grace period or eventual deletion policy may be acceptable.',
    supportingPublications: ['google-aip-214'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-google'] as const satisfies readonly SignalSetSlug[];
export default signal;
