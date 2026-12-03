import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/reliability/REL-014.md. No database-managed fields. */
const signal = {
    slug: 'client-bypasses-failover-service-address',
    name: 'Client Bypasses Failover Service Address',
    summary:
        "A critical client targets a particular member's address instead of a stable service endpoint that can follow an active node change.",
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['backend', 'infrastructure'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A caller persists or hardcodes the IP/hostname of one cluster member when the supported dependency contract uses a stable service endpoint, load-balancer address or discoverable healthy member set. On node failover the caller continues addressing a dead or demoted member, despite another instance being able to serve the request.',
    consequences:
        "- Planned and unplanned failover fails for the consumer even though the dependency's service address remains available.\n- Client restart or manual configuration changes become necessary to recover connectivity after a node change.",
    detection:
        "- During deployment and scaling, check whether callers are coupled to each backend member's identity rather than a documented **service-level address or discovery contract**. The service binding, not an exact virtual-IP technique, is the important integration guarantee.\n- Trace runtime address construction, service discovery, environment configuration, client DNS caching, direct member links and published endpoints.\n- Identify the dependency's supported failover contract and a concrete failure path where the caller pins to one member rather than following discovery or service routing. Verify client resolvers refresh or reconnect where needed.\n- Do not require a virtual IP specifically: modern service DNS, managed endpoints, gateways and client-side discovery can satisfy the same contract. Avoid inventing HA guarantees absent from actual requirements.",
    remediation:
        "- Use the provider's documented stable endpoint or failover-aware discovery, reconnect after connection loss and apply bounded retry semantics to genuinely retry-safe operations.\n- Test controlled leader/member failover, including DNS address changes, in-flight transactions and transport errors.",
    exceptions:
        '- Direct node access may be required for administration, partition-local work, leader-only semantics or debugging. A single-instance non-HA service has no failover contract to violate.',
    supportingPublications: [
        'software-engineering-at-google',
        'designing-data-intensive-applications',
        'release-it-1e',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'software-engineering-at-google',
    'designing-data-intensive-applications',
    'release-it-1e',
] as const satisfies readonly SignalSetSlug[];
export default signal;
