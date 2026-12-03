import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/performance/PERF-006.md; source ID PERF-006. */
const signal = {
    slug: 'oversized-http-cookies-repeated-across-requests',
    name: 'Oversized HTTP Cookies Repeated Across Requests',
    summary:
        'Large cookie payloads are retransmitted and parsed on many requests even when only a small identifier or subset is needed.',
    source: 'ai',
    category: SignalCategoryCode.PRF,
    areas: ['api', 'backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A service persists large serialized objects or repeated application data in cookies, which browsers attach to subsequent matching requests. This multiplies upload bytes, proxy/backend parsing and potentially header-limit failures for state that is rarely needed on most requests.',
    consequences:
        '- Per-request network, gateway, server and client uplink costs grow with cookie size and request frequency; large values can trigger rejected requests or CDN/proxy limits.\n- Client storage may become stale across releases and send outdated state repeatedly, increasing defensive parsing and compatibility work.',
    detection:
        '- Inspect actual Set-Cookie headers, cookie name/path/domain scope and the aggregate Cookie header sent on representative user journeys, including asset and API requests.\n- Identify bulky repeated fields and whether the backend genuinely needs them on every request. Measure impact against real traffic, upload speed and proxy/header budgets; distinguish bounded signed/encrypted compact tokens from full business-object serialization.\n- Do not flag all client-held state or JWTs merely because their contents are larger than an opaque session ID; require material size, frequency or failure exposure.',
    remediation:
        '- Use compact identifiers or minimal claims, narrower path/domain scope and appropriate server-side or external storage when lifetime and trust needs justify it.\n- Version and validate client-held formats as untrusted, and avoid relying on client cookies for authoritative prices, permissions or mutable business rules (SE-002).',
    exceptions:
        '- Bounded self-contained session tokens are a legitimate stateless deployment trade-off; some cookie payloads intentionally save storage reads and remain well within budgets.',
    supportingPublications: ['release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['release-it-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
