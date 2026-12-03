import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/reliability/REL-016.md. No database-managed fields. */
const signal = {
    slug: 'high-availability-cluster-depends-on-a-single-control-plane-node',
    name: 'High-Availability Cluster Depends on a Single Control-Plane Node',
    summary:
        'A redundant service cluster can no longer admit, route or coordinate essential work when its only controller fails.',
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['infrastructure'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A cluster has multiple worker/data nodes, but an essential scheduler, coordinator, leader election service or routing controller runs only once without failover. The control node is a dependency of the promised high-availability function rather than merely an optional management UI.',
    consequences:
        '- The cluster cannot safely elect replacements, redistribute work or continue required operations after controller failure, defeating its redundancy objective.\n- The controller can become both a scaling bottleneck and a single-failure outage source.',
    detection:
        '- Verify the independent start/stop and recovery of cluster instances and distinguish a replaceable leader role from an irreplaceable controller node. Test the advertised HA capability under controller loss before reporting a single point of failure.\n- Map data plane and control plane dependencies, leader roles, quorum and failover mechanisms in deployment manifests and architecture. Establish exactly which operations stop when the controller disappears.\n- Verify whether standby controllers, distributed consensus, provider-managed control planes or cached/continuing data-plane behavior already satisfy stated availability needs.\n- Do not label the mere existence of a leader or single writer as a defect: a singleton _role_ can be safe with reliable election/failover, and some control failures do not interrupt in-flight work.',
    remediation:
        '- Provide justified redundant control plane/election or managed HA controller, with tested recovery and quorum/fencing behavior; avoid introducing split-brain risk while solving the single-node dependency.\n- Test controller loss, restart and network partition using requirements for availability and consistency.',
    exceptions:
        '- Small low-criticality clusters can intentionally accept controller downtime; adding a complex consensus system can be disproportionate.',
    supportingPublications: ['designing-data-intensive-applications', 'release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'designing-data-intensive-applications',
    'release-it-1e',
] as const satisfies readonly SignalSetSlug[];
export default signal;
