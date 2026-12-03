import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/api/API-004.md; source document remains immutable. */
const signal = {
    slug: 'missing-conditional-guard-on-conflicting-updates',
    name: 'Missing Conditional Guard on Conflicting Updates',
    summary: 'An API silently overwrites concurrent edits despite a domain requirement to detect conflicting writes.',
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
        'Two clients load the same version of a resource and submit competing writes. The API does not check ETag, version or an equivalent precondition even though the domain requires preventing lost updates.',
    consequences:
        "- One user's state changes disappear without any conflict notification.\n- Automated integrators cannot safely handle edits from other writers.",
    detection:
        '- Trace GET-to-update workflows, update preconditions and underlying compare-and-swap/transaction semantics.\n- Reproduce two edits based on one initial version; check whether the second is rejected, merged or intentionally last-write-wins.\n- Do not assume optimistic locking is mandatory for append-only operations or resources with an explicit LWW contract.',
    remediation:
        '- Use conditional updates (e.g. ETag/If-Match, version check) or equivalent domain-aware conflict resolution.\n- Return an actionable conflict/precondition response and support client refetch or merge.',
    exceptions:
        '- Collaboration models with CRDTs, server-side merges or deliberate last-write-wins can be valid alternatives.',
    supportingPublications: ['zalando-restful-api-guidelines', 'google-aip-154'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-google', 'company-zalando'] as const satisfies readonly SignalSetSlug[];
export default signal;
