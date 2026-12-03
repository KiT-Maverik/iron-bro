import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Security review from signals/security/RI-SE-001.md, not a verified production incident. */
const signal = {
    slug: 'security-privileged-listener-bound-to-an-unintended-network',
    name: 'Privileged Listener Bound to an Unintended Network',
    summary:
        'A privileged administration or internal-only service listens on interfaces reachable by clients outside its required network boundary.',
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
        'An application uses an all-interfaces listener, wrong bind address or broadly published port for an administrative/backup/internal protocol that is intended for an isolated network. On a multihomed host, binding to every address may expose the capability on production-facing or untrusted interfaces. This is an _effective network-boundary_ mistake, not proof that authentication is absent.',
    consequences:
        '- Administrative commands, internal diagnostics or high-trust protocols become reachable from a broader network, increasing attack and disruption exposure.\n- A deployment can appear correct in a single-interface development environment while violating production network segmentation.',
    detection:
        '- Locate administrative and internal listeners; inspect source-level bind addresses, Docker port mappings, Kubernetes Services, ingress, security groups, host firewalls and service-mesh policies.\n- Establish intended source networks and which interfaces/addresses actually accept traffic in the deployed environment. A wildcard bind behind effective deny-by-default network controls can be safe; do not infer internet reachability solely from `0.0.0.0`.\n- Report an exposure confirmed by configuration and topology; where runtime reachability cannot be verified, present a conditional risk, not a proven breach. Differentiate SE-018, which specifically concerns database listener exposure.',
    remediation:
        '- Bind privileged endpoints to designated private interfaces or enforce equivalent explicit network policy; use authenticated, audited administrative access and strict service identity as complementary controls.\n- Test the effective ingress paths in a controlled environment; verify legitimate operations are not accidentally blocked.',
    exceptions:
        '- Some container/service-mesh platforms intentionally use wildcard binds while implementing hard ingress isolation externally. A public administrative API may be justified with strong explicit authorization and additional controls.',
    supportingPublications: ['release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['release-it-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
