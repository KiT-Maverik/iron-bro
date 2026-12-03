import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Converted from signals/api/RI-API-001.md; authored source stays frozen. */
const signal = {
    slug: 'reverse-proxy-backend-identity-leaks-into-public-url-generation',
    name: 'Reverse-Proxy Backend Identity Leaks into Public URL Generation',
    summary:
        'A service behind an ingress generates client-facing absolute URLs with its internal hostname, protocol or port instead of the public origin.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['api', 'backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "Code constructs redirects, links or callback URLs from the backend socket's own address rather than from the configured public origin or trusted forwarding context. Behind a reverse proxy, the backend's hostname, scheme and port can differ from what the client can access.",
    consequences:
        '- Users receive redirects and resource links targeting inaccessible private hosts, wrong ports or HTTP instead of HTTPS.\n- OAuth callback, asset and absolute-URL consumers can break despite otherwise successful proxy routing.',
    detection:
        '- Trace absolute URL creation through request handlers, email generation, redirect logic and middleware; compare backend addresses with configured public ingress origins.\n- Test with differing external and internal host/scheme/port and inspect emitted Location headers, callback links and canonical URLs. Verify whether proxy headers are trusted only from the actual ingress; attacker-controlled forwarded hosts must not become arbitrary redirects.\n- Do not flag relative links, correct public-origin configuration or a deliberate internal-only API where the backend address is part of the contract.',
    remediation:
        '- Use a validated external origin or framework-supported trusted proxy configuration; preserve host/scheme/port correctly and restrict which proxies may supply forwarding information.\n- Add deployment integration tests for reverse-proxied paths and canonical redirect/link generation.',
    exceptions:
        '- Internal services may intentionally generate cluster-local URLs; some ingress layers rewrite Location headers safely under a documented contract.',
    supportingPublications: ['release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['release-it-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
