import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Converted from signals/api/API-032.md; authored source stays frozen. */
const signal = {
    slug: 'published-api-contract-diverges-from-deployed-handler',
    name: 'Published API Contract Diverges From Deployed Handler',
    summary:
        'OpenAPI or another canonical public contract describes fields, validation, statuses or behavior that the deployed endpoint does not implement.',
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
        "An endpoint's published interface promises a request shape, status, error structure or response schema that differs from its actual runtime behavior, yet clients and generated SDKs rely on the published specification.",
    consequences:
        '- Generated clients send invalid requests or reject valid server responses; integration failures may escape server-only tests.\n- Changes pass compilation while deployed behavior and public documentation drift independently.',
    detection:
        "- Identify the authoritative API contract for the deployed version and compare representative requests and responses against the actual handler, including validation, security requirements and error paths.\n- Run contract tests against the deployed HTTP endpoint or faithful integration environment, not just an in-memory controller mock. Confirm a real protocol mismatch with concrete fields/statuses rather than merely different internal types.\n- Differentiate this runtime contract drift from AR-015's multiple sources of truth generally and API-010's intentionally breaking published version changes.",
    remediation:
        '- Bring implementation and authoritative schema into agreement, with backwards-compatible migration when clients already consume the current behavior.\n- Generate or validate protocol contracts at a reliable boundary and add consumer-facing integration tests.',
    exceptions:
        '- Documented experimental endpoints, non-authoritative examples or intentionally versioned prerelease specs can differ within explicitly stated compatibility rules.',
    supportingPublications: ['zalando-restful-api-guidelines'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-zalando'] as const satisfies readonly SignalSetSlug[];
export default signal;
