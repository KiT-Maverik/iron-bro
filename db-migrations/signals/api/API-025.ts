import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Typed editorial review of signals/api/API-025.md; no database-generated identities. */
const signal = {
    slug: 'ambiguous-timestamp-and-duration-semantics-at-api-boundary',
    name: 'Ambiguous Timestamp and Duration Semantics at API Boundary',
    summary:
        'An API mixes instants, local civil times or durations without a clear interpretation, causing clients to execute operations at different times.',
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
        'A request field representing an absolute instant omits required time-zone/offset semantics, or a duration value uses an undocumented unit. Serializers and consumers interpret the same value differently, including at daylight-saving transitions or across runtimes.',
    consequences:
        '- Jobs, expirations, reservations or financial cutoffs may run at the wrong instant.\n- Client-specific parsing conventions create inconsistent stored values across services.',
    detection:
        "- Identify date/time fields on the relevant endpoint and the contract's semantic type: absolute instant, calendar date, civil time, offset or duration. Trace parser and serializer behavior in every involved service.\n- Use controlled examples with an explicit offset, an offset-less local timestamp, a DST transition, and a small duration; verify round-trip interpretation and effects.\n- Report when ambiguity produces or can plausibly produce a contract violation, rather than requiring every date/time to be UTC or prescribing a framework-specific type.",
    remediation:
        '- Specify distinct wire representations for instants, civil dates and durations, with unambiguous offset or unit where needed; validate conversions at the boundary.\n- Add cross-time-zone and DST tests and preserve historical compatibility if correcting an externally used field.',
    exceptions:
        '- A date-only field, local-business-time contract or consistently specified epoch numeric representation can be intentional; the issue is inconsistent or unknown interpretation.',
    supportingPublications: ['google-aip-142', 'zalando-restful-api-guidelines'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-google', 'company-zalando'] as const satisfies readonly SignalSetSlug[];
export default signal;
