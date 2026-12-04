import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/reliability/REL-012.md. No database-managed fields. */
const signal = {
    slug: 'validation-environment-omits-critical-production-topology',
    name: 'Validation Environment Omits Critical Production Topology',
    summary:
        'Preproduction environments omit deployment boundaries or component multiplicity that materially change runtime behavior under real traffic.',
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['tests', 'infrastructure'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'Tests exercise code in an environment that differs materially from its expected production topology: clustered services are represented by single instances, critical firewalls or proxies are absent, service discovery differs, or configuration overrides do not reflect production dependencies. These differences can mask runtime failures that tests appear to cover.',
    consequences:
        '- Failover, networking, session-affinity, resource-budget and configuration errors first appear after production deployment.\n- Validation results can be falsely reassuring because the exercised behavior is not the production behavior.',
    detection:
        '- Prioritize **topology and multiplicity** (one instance versus clustered nodes, network segmentation, proxies, load balancers and remote filesystem boundaries) over superficial configuration equality. Separate expected environment differences (names/IPs, instance count budgets) from missing behaviors, and inspect whether multiple logical hosts have been accidentally collapsed into a shared test filesystem.\n- Compare repository-managed deployment manifests, environment overlays, network policies, proxy/load-balancer routing, instances, stateful components and secrets/configuration strategy across test/staging and production.\n- Identify a specific production behavior or failure mode that depends on a missing difference. Determine whether targeted environment simulation, chaos/load tests or contract tests already exercise it elsewhere.\n- Do not demand a full copy of production; verify that a documented critical property is absent from _all_ appropriate validation paths and report that evidence rather than topology differences by themselves.',
    remediation:
        '- Align high-risk deployment properties where practical or reproduce them with targeted test fixtures: production-like clustering, networking boundaries, session routing, failure injection and environment-specific configuration validation.\n- Keep secrets segregated while validating key names, required configuration and override semantics; retain documented intentional differences.',
    exceptions:
        '- Small projects or serverless/managed infrastructure may not justify full-fidelity staging; deterministic contract tests and provider-managed platform guarantees may provide sufficient assurance for specific risks.',
    supportingPublications: ['release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['release-it-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
