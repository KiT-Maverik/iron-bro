import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Security review from signals/security/RI-SE-005.md, not a verified production incident. */
const signal = {
    slug: 'security-sensitive-integration-traffic-uses-an-unintended-network-route',
    name: 'Sensitive Integration Traffic Uses an Unintended Network Route',
    summary:
        'Application-to-dependency traffic traverses a network outside its required security boundary because routing or source-interface selection is not enforced.',
    source: 'ai',
    category: SignalCategoryCode.SEC,
    areas: ['infrastructure', 'backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A service is required to communicate with a backend over a private segment, VPN, egress gateway or similarly protected route, but its effective destination or source-interface configuration can send that data over an unintended network. This is distinct from exposing an inbound privileged listener.',
    consequences:
        '- Sensitive requests may bypass expected network monitoring or access controls, and availability may depend on an unauthorized or less reliable path.\n- A correct development route can fail in multihomed production environments where subnets, DNS and default gateways differ.',
    detection:
        '- When operational monitoring sends hostnames, usernames, stack traces or internal addresses across network segments, inspect confidentiality and network isolation requirements for telemetry transport. Do not assume an ordinary encrypted managed observability endpoint is an improper external route solely because the network is shared.\n- Trace outbound endpoint hostnames, IP resolution, egress proxies/VPN settings, routing tables, Kubernetes egress/network policies and required client network identity.\n- Establish the intended route and data sensitivity, then confirm effective egress path using authorized network tests or infrastructure evidence. Do not infer an exposure solely from a public-looking hostname when a VPN/private endpoint or transport protection is active.\n- Separate routing requirements from encryption requirements: traffic can be encrypted over a public network as an intentionally approved architecture.',
    remediation:
        '- Configure the correct service discovery and protected route, egress policy or source-interface binding; verify effective connectivity and failure-mode behavior across environments.\n- Document necessary trusted integration paths and enforce them through deployment checks without copying hardcoded instance addresses.',
    exceptions:
        '- Approved internet-facing encrypted APIs with appropriate authentication can be safe. Some platforms abstract routes entirely via managed private connectivity.',
    supportingPublications: ['release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['release-it-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
