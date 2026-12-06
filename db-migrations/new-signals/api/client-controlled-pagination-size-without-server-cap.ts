import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/**
 * Human-reported API review signal.
 * Distinct from API-001 (collections lacking a bounded listing contract):
 * this targets a specific validation bypass in an otherwise paginated API.
 */
const signal = {
    slug: 'api-client-controlled-pagination-size-without-server-cap',
    name: 'Client-Controlled Pagination Size Without Server Enforcement',
    summary:
        'A paginated API exposes a page-size parameter but lets clients bypass the intended response-size boundary with unsupported or excessive values.',
    source: 'human',
    category: 'PRF',
    areas: ['api', 'backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A list endpoint advertises pagination and may show a small, fixed page-size selector in the UI, yet its trusted request boundary does not enforce the supported page sizes or a realistic resource budget. The backend directly converts or forwards user-controlled limit, size, take, first, or pageSize values to query builders, database LIMIT/OFFSET operations, ORM fetches, or response assemblers. A caller can bypass UI defaults and request thousands of records in one ordinary page even though the endpoint was designed to serve compact listings. Client-side select options, TypeScript-only types, or an API-documentation maximum do not constrain adversarial HTTP input.',
    consequences:
        'A single request can cause excessive database work, object hydration, memory allocation, serialization, network transfer, and long tail latency. Concurrent oversized requests may exhaust worker capacity or connection pools and degrade availability for unrelated users. The risk exists even where the UI always requests a safe page size.',
    detection:
        'Select a publicly reachable or otherwise untrusted list operation with a configurable size. Trace request parsing through runtime schema validation, middleware, service logic and the actual database/query or aggregation boundary. Compare the documented supported sizes and default with what the server accepts when the field is omitted, malformed, zero, negative, fractional, duplicated, or very large (for example 10000); verify the effective limit sent to storage rather than trusting the response length alone. Check every entry point to the same service, including direct HTTP requests and internal callers, for bypasses. Establish that no gateway or trusted downstream control already imposes an equivalent cap. Distinguish API-001, which concerns an ordinary collection listing without an effective bounded pagination contract at all: do not issue both findings for the same unbounded request path unless there are independently actionable defects.',
    recommendations:
        'Define a single runtime-validated page-size contract with explicit supported values or a justified upper bound, a safe default, and documented handling of invalid requests (reject or normalize). Reuse that contract in the HTTP handler, API client and UI, and ensure the validated value—not the raw query parameter—is passed to persistence and response assembly. Keep any internal bulk-export or streaming endpoint separate with its own authorization, resource and concurrency controls. Add tests for missing, invalid, unsupported and excessive sizes, including direct server calls that bypass the UI; verify database queries never receive an uncontrolled count.',
    exceptions:
        'A purpose-built bulk export, controlled batch job or streaming API may legitimately allow larger outputs with suitable authorization, quotas, resource limits and a separate operational contract. Some endpoints need sizes other than the UI suggestions; a documented bounded range can be appropriate instead of an enum. An effective enforced limit at a trusted shared layer satisfies the intent even if individual handlers do not repeat the check. No particular numeric cap or automatic fallback policy is universally required.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
