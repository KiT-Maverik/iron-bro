import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/api/API-005.md; source document remains immutable. */
const signal = {
    slug: 'misleading-http-status-from-infrastructure',
    name: 'Misleading HTTP Status From Infrastructure',
    summary: 'A gateway or proxy returns a response status whose semantics falsely describe backend resource state.',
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
        'A missing upstream route or unavailable service yields 404 as though the requested resource did not exist, or middleware rewrites other status codes into misleading authoritative outcomes.',
    consequences:
        '- Clients may permanently discard resource references or stop retrying a temporary outage.\n- Monitoring attributes application failures to false client or business errors.',
    detection:
        '- Trace status generation through ingress, gateways and application handlers, including missing-route and upstream-unavailable tests.\n- Verify actual client assumptions and whether middleware explicitly provides authoritative resource responses.\n- Distinguish a genuine application-level 404 from a proxy-generated routing error.',
    remediation:
        '- Preserve backend status meaning and use appropriate gateway/server failure statuses for infrastructure faults.\n- Document gateway exceptions and test end-to-end behavior with missing upstream routes.',
    exceptions:
        '- Gateways may intentionally return authoritative statuses when delegated that responsibility by contract.',
    supportingPublications: ['zalando-restful-api-guidelines'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-zalando'] as const satisfies readonly SignalSetSlug[];
export default signal;
