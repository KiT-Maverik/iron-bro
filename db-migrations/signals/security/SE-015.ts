import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source: signals/security/SE-015.md; no stored identity authored. */
const signal = {
    slug: 'security-missing-rate-limiting',
    name: 'Missing Rate Limiting',
    summary: 'Sensitive or costly endpoints lack appropriate abuse controls.',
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
        'A publicly reachable, computationally expensive or abuse-sensitive business flow lacks a practical constraint on repeated or excessive use by a caller or coordinated callers. Missing a particular rate-limiter library is not evidence: limits may be enforced through quotas, workflow rules, concurrency controls or upstream systems.',
    consequences:
        '- Attackers or buggy clients can exhaust scarce compute, dependency capacity or paid third-party operations and reduce availability for other customers.\n- Automated callers may capture limited inventory, spam invitations or repeatedly consume promotions despite ordinary authentication and inexpensive individual requests.',
    detection:
        '- Identify the resource or business invariant at risk, expected traffic, who can invoke the flow and applicable user/account/IP/tenant and global budgets. Trace enforcement through gateways, service code, queues, vendor quotas and business-state constraints.\n- Test safely under controlled load whether a permitted account or coordinated set of accounts can exceed the documented budget, including retry/reconnect paths and distributed instances. Check whether limits are atomic/consistent enough for the risk and whether denial occurs before irreversible side effects.\n- For real throttling, verify client-visible retry/backoff behavior and whether `429` / `Retry-After` semantics are appropriate to the published API. A lack of such headers is a separate usability concern unless it materially amplifies the abuse/availability problem.\n- Flag only an evidenced resource-consumption or sensitive-workflow exposure given the actual threat model; do not require uniform arbitrary limits on every endpoint.',
    remediation:
        '- Select proportionate controls for the specific threat: per-principal and global quotas, concurrency/admission bounds, cost budgets, inventory reservation limits, abuse detection, or rate limits at the appropriate boundary. Make distributed counters/limits reliable enough for the required guarantee and consider evasion via multiple accounts.\n- Fail predictably before expensive work, expose safe throttling and bounded retry guidance where the protocol calls for it, and preserve legitimate burst allowances and administrative exceptions.\n- Validate controlled excess-usage tests, normal legitimate workflows, reset windows and dashboard/alert coverage; tune controls from observed business capacity rather than imposing a fixed universal request-per-second threshold.',
    exceptions:
        '- Narrow trusted service-to-service paths may rely on network identity, hard concurrency budgets or upstream quotas instead of an endpoint-local rate limiter.\n- Low-cost or deliberately public endpoints with a well-supported capacity model may not require caller-specific throttling. Exact timing/burst requirements can justify explicit exemptions with other safeguards.',
    supportingPublications: [
        'source-owasp-api-security-top-10-2023',
        'zalando-restful-api-event-guidelines',
        'release-it-1e',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'source-owasp-api-security-top-10-2023',
    'company-zalando',
    'release-it-1e',
] as const satisfies readonly SignalSetSlug[];
export default signal;
