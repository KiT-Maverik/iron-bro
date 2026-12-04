import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/api/API-003.md; source document remains immutable. */
const signal = {
    slug: 'pagination-token-not-bound-to-query-context',
    name: 'Pagination Token Not Bound to Query Context',
    summary:
        'A continuation token can be reused with different filters or resource scopes and return an inconsistent collection.',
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
        "Pagination state encodes an offset/anchor but ignores the original query's filter, sort or tenant resource. The next request changes these parameters while still using the old token.",
    consequences:
        '- Missing or duplicated results, confusing collection traversal and possible scope confusion.\n- Clients may rely on undocumented token behavior across changing queries.',
    detection:
        "- Trace token creation, parsing and validation across successive list requests. Determine which original parent resource, filter, ordering, tenant and other contractually fixed parameters form the effective query identity.\n- In authorized tests, reuse a genuine token with a changed filter, sort, parent collection and user/tenant identity; verify that the API rejects incompatible reuse or intentionally resets the traversal rather than silently combining two queries. Check correctly scoped authorization on every request independently of token validity.\n- Distinguish pagination continuation from an access token: possession of a cursor must not grant cross-tenant privileges. Some contracts may permit page-size changes; confirm the provider's actual supported variation before flagging a mismatch.",
    remediation:
        '- Bind continuation state to the parent collection and the query parameters that must stay invariant, for example by embedding validated context in a protected opaque token or linking a server-side cursor to a stored query identity.\n- When a token is replayed with incompatible parameters, return a documented invalid-token response or require a new first page; always perform current authorization checks for the requested resource.\n- Test query changes, expired tokens and permitted page-size variations, including server rollout behavior, to ensure cursor integrity does not break legitimate pagination or turn into a security credential.',
    exceptions:
        '- A published stateless keyset cursor may intentionally permit safe variation in page size or display-only options, as long as the resulting traversal remains correct and isolated.\n- An invalid token being rejected is expected contract behavior, not a defect.',
    supportingPublications: ['google-aip-158', 'zalando-restful-api-guidelines'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-google', 'company-zalando'] as const satisfies readonly SignalSetSlug[];
export default signal;
