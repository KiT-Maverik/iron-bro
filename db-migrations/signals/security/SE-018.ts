import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source: signals/security/SE-018.md; no stored identity authored. */
const signal = {
    slug: 'security-unnecessary-public-database-network-exposure',
    name: 'Unnecessary Public Database Network Exposure',
    summary:
        'A production database listener may be reachable from untrusted networks without a justified network access boundary.',
    source: 'human',
    category: SignalCategoryCode.SEC,
    areas: ['infrastructure', 'database'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A production database service accepts network connections from the public internet or other untrusted networks beyond what the application and its authorized operators require. Broad exposure increases the attack surface even when authentication is enabled.\n\nThe issue is the **unnecessary and insufficiently restricted effective network exposure**, not the mere existence of an external hostname, a listening port, or an intentionally reachable managed database.',
    consequences:
        '- The database listener may be targeted directly for credential attacks, exploitation of service vulnerabilities, or denial of service.\n- Defense-in-depth is weakened: an authentication or database configuration failure may have a greater impact.\n- The deployed network boundary may not match the intended private architecture.',
    detection:
        'Inspect deployment and infrastructure definitions, where available: database host binding and published ports (for example, Docker Compose), Kubernetes Services and ingress paths, cloud database public-access settings, security groups, firewall and network policies, IaC, and documented connectivity requirements. For PostgreSQL, examine relevant listener and host-based access configuration when accessible.\n\nDistinguish **potential exposure in source-controlled configuration** from **verified effective reachability**. A published port, a public-access flag, or a public hostname is a reason to investigate, but firewalls, allowlists, private routing, proxies, VPNs and other controls can change who can actually connect. Conversely, the repository may contain no infrastructure configuration while production is exposed through settings managed outside Git.\n\nConfirm the intended clients, allowed source networks, authentication and encryption controls, and the effective deployed path. Report the evidence, uncertainty, and authorized scope. If live network access cannot be verified, label the risk _unverified_ rather than claiming that the database is internet-accessible. Perform connection or network tests only with explicit authorization; never attempt credential guessing or intrusive scanning.',
    remediation:
        'Prefer private network connectivity for application-to-database traffic. Restrict inbound access to the smallest necessary set of trusted source networks or identities; use private endpoints, network policies, allowlists or VPN/bastion access where appropriate. Maintain strong database authentication, least-privilege accounts, TLS where applicable, and monitoring as independent protections.\n\nVerify the deployed effective configuration after changes; avoid breaking legitimate clients merely because a listener appears public in a config file.',
    exceptions:
        'Some managed or remote databases deliberately accept connections over public networks. This can be an accepted architecture when access is restricted to justified clients, protected by effective network rules, authenticated and encrypted appropriately, and the residual risk is understood. Local development port mappings that are not exposed on deployed public interfaces are not production findings. An external DNS name or public IP alone is not sufficient evidence of an exploitable defect.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
