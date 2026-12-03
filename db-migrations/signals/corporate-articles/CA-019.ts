import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/corporate-articles/CA-019.md; see adjacent provenance notes. */
const signal = {
    slug: 'corporate-missing-mandatory-api-contract-schema',
    name: 'Missing Mandatory API Contract Schema',
    summary:
        "An API endpoint lacks the request/response schema documentation required by the project's approved and applicable contract policy.",
    source: 'ai',
    category: 'CDQ',
    areas: ['api', 'documentation', 'tooling'],
    problem:
        'An API changes or is introduced under a documented MUST-level OpenAPI (or equivalent) requirement, but its published contract omits the request/response shapes, constraints or route. This is a verifiable policy-contract gap, not a universal prohibition against undocumented private APIs.',
    consequences:
        '- Clients and tooling lack a reliable machine-readable contract; drift becomes harder to identify.\n- A change may violate an active organizational standard and fail policy-aware review.',
    detection:
        '- Locate the authoritative API contract requirement and verify that it applies to this endpoint, lifecycle stage and environment. A general preference for OpenAPI is not an organization-wide MUST.\n- Compare registered/publicly exposed routes with the published contract, including methods, request body, parameters, authentication, response schemas, required flags and error variants.\n- Check whether code-first generation or another canonical contract already supplies the missing description. Report only a required, absent or materially inaccurate contract; do not demand redundant handwritten schemas.',
    remediation:
        '- Document or generate accurate API schemas from the canonical source, with applicable required/optional fields and response variants.\n- Add CI drift/coverage checks when the organization enforces the policy; avoid duplicating sources of truth.',
    exceptions:
        '- Projects without an applicable mandatory schema policy should not be flagged under this rule.\n- Internal, experimental, generated or exempted APIs may follow an explicitly different documentation contract.',
    supportingPublications: ['cloudflare-engineering-standards-enforcement'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-cloudflare'] as const satisfies readonly SignalSetSlug[];
export default signal;
