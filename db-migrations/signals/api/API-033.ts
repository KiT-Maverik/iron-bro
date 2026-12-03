import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Converted from signals/api/API-033.md; authored source stays frozen. */
const signal = {
    slug: 'state-changing-business-operation-exposed-through-safe-http-method',
    name: 'State-Changing Business Operation Exposed Through Safe HTTP Method',
    summary:
        'An HTTP GET or HEAD endpoint performs an intended business mutation despite clients and intermediaries treating the method as safe.',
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
        'A GET or HEAD handler triggers a non-incidental domain action such as approving an order, initiating payment, revoking a credential or deleting a record. Because these methods promise safe semantics, browsers, link crawlers, prefetchers, health checks and caches may invoke them without expecting a business change.',
    consequences:
        '- Automatic link fetches or repeated safe requests unexpectedly execute business operations.\n- Caching and clients can mis-handle success because HTTP method semantics contradict actual effects.',
    detection:
        "- Trace routes for GET/HEAD, including parameters such as `action`, `confirm` or `delete`, and inspect service calls that change domain state or trigger external effects.\n- Issue the safe request against controlled state and verify whether an intended business operation occurs; repeat using an unactioned/unconfirmed resource to distinguish a real mutation from incidental logging, metrics or cache warming.\n- Verify whether the route is genuinely the action's authority. A GET that only displays a confirmation page, or one that performs incidental statistics, is not automatically defective.",
    remediation:
        "- Move intended business mutations to an appropriate unsafe method, with explicit authorization, CSRF protections where relevant and idempotency semantics matching the action.\n- Keep GET/HEAD read-only from the caller's perspective and add a regression test proving link preview or prefetch cannot execute the command.",
    exceptions:
        '- Safe requests may produce incidental logs, accounting or cache maintenance when those effects are not the requested operation. A one-time token confirmation flow may use GET to display a page but should not execute the irreversible operation just by fetching it.',
    supportingPublications: [
        'zalando-restful-api-guidelines',
        'source-rfc-editor-org-rfc-rfc9110-html',
        'google-aip-136',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-google', 'company-zalando'] as const satisfies readonly SignalSetSlug[];
export default signal;
