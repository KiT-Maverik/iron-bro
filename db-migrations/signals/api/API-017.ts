import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Edited and classified from signals/api/API-017.md; frozen source remains intact. */
const signal = {
    slug: 'authenticated-api-response-cached-across-user-boundaries',
    name: 'Authenticated API Response Cached Across User Boundaries',
    summary:
        "A shared response cache can serve one caller's private API data to a different principal because cache scope or key omits required authorization context.",
    source: 'ai',
    category: SignalCategoryCode.SEC,
    areas: ['api', 'backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "An endpoint returns user- or tenant-specific data with cache settings that allow shared reuse, or a gateway/application cache keys responses only by URL when the representation depends on authorization context. An unrelated caller can receive a prior principal's cached data.",
    consequences:
        '- Cross-user or cross-tenant disclosure of personal, financial or privileged information.\n- Incorrect cached authorization-sensitive responses can persist after permission changes.',
    detection:
        '- Trace cache locations (browser, reverse proxy, CDN, gateway, application) and actual cache keys, including URL, representation headers, tenant/user scope and authentication context.\n- Test with two controlled principals accessing the same URL whose legitimate responses differ. Inspect Cache-Control, Vary, proxy bypass rules and whether a shared cached representation crosses those boundaries.\n- Check for correctly partitioned private caches, public resources and cache-layer authorization enforcement; the absence of a header in one source file alone is not sufficient evidence.\n- For negotiated API versions or media representations, also check whether shared caches vary on the relevant representation headers. Cross-version cache contamination can cause a contract mismatch even without cross-user disclosure; avoid duplicate findings when one cache-key defect explains both.',
    remediation:
        '- Prevent shared caching of sensitive personalized responses (`no-store` or an appropriate private caching contract) and correctly scope application/gateway cache keys to the authorization context.\n- Define freshness and invalidation for permission changes; include security regression tests across principals and cache hits.',
    exceptions:
        '- Explicitly public resources and genuinely authorization-invariant representations can be shared safely; private per-user caches are acceptable when isolation is verified.',
    supportingPublications: ['zalando-restful-api-guidelines'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-zalando'] as const satisfies readonly SignalSetSlug[];
export default signal;
