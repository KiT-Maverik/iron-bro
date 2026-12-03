import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source: signals/security/SE-020.md; no stored identity authored. */
const signal = {
    slug: 'security-server-side-request-forgery-through-user-controlled-fetch-target',
    name: 'Server-Side Request Forgery Through User-Controlled Fetch Target',
    summary:
        'An API allows untrusted input to make the backend fetch internal or otherwise forbidden network resources.',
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
        'A webhook tester, image fetcher, URL preview or import endpoint accepts an attacker-influenced URL, follows redirects or DNS changes, and sends server-originated requests into internal networks or protected metadata services.',
    consequences:
        '- Internal services and cloud metadata endpoints may be reached using server privileges.\n- Sensitive data can be disclosed or used to pivot into other trusted systems.',
    detection:
        '1. Trace all backend URL construction/fetch operations reachable from user-supplied URLs, redirects, file uploads, webhooks, previews and URL-bearing JSON fields. Identify where authority, host, scheme, port and credentials are parsed and validated.\n2. Establish the protected destinations in this deployment: loopback, link-local/metadata, private networks, internal service names and privileged control APIs. Inspect effective egress controls, name resolution, redirects and proxy behavior; a string match on the initially supplied hostname is not sufficient if later resolution changes the target.\n3. In an authorized isolated test, request a controlled forbidden destination or synthetic metadata endpoint, including redirect and DNS-resolution cases. Verify the server cannot reach it and no response or side effect is relayed to the caller. Never probe production internal addresses without authorization.\n4. Confirm the target is attacker-influenced and bypasses an intended boundary. Intentional server-to-server integrations with strict destination allowlists, safe network routing or dedicated restricted fetchers are not automatically SSRF.',
    remediation:
        '- Prefer allowlisted destinations; revalidate resolved addresses and redirect hops, restrict schemes and ports, block private/metadata networks at egress, and isolate outbound fetchers.\n- Use maintained URL parsing libraries and avoid returning unrestricted fetched content.',
    exceptions:
        '- Privileged administration tools may intentionally fetch private services when tightly authorized and network-scoped.',
    supportingPublications: ['source-owasp-api-security-top-10-2023'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['source-owasp-api-security-top-10-2023'] as const satisfies readonly SignalSetSlug[];
export default signal;
