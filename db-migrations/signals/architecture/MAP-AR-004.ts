import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'distributed-service-boundaries-without-a-demonstrable-independence-benefit',
    name: 'Distributed Service Boundaries Without a Demonstrable Independence Benefit',
    summary:
        'Capabilities are split across separately operated services while their observed release, scaling and ownership behavior remains tightly coupled and distribution adds material overhead.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['infrastructure', 'backend'],
    architectureStyles: ['microservices'],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `An application has been divided into independently hosted services even though the actual capabilities remain operationally coupled, and maintaining the network and deployment boundaries imposes identifiable costs without a corresponding, demonstrated independence requirement. This is not a ban on microservices: it is a mismatch between **actual deployment boundaries and the architecture characteristics the system needs**. The mere absence of a written business justification is insufficient to establish a finding.`,
    consequences: `- Separate processes, service discovery, deployment workflows, credentials and monitoring multiply operational and security-maintenance obligations with little practical isolation.
- Releasing one capability still requires synchronized deployments, coordinated contracts or shared-state changes, so promised delivery independence is not achieved.
- Cross-process communication and partial failures add latency and failure modes to operations that could otherwise use a local module boundary.`,
    detection: `- Inspect service/deployment manifests, module ownership, call graphs, release workflows, shared persistent stores, versioned contracts and integration tests. Identify whether services can actually be deployed, recovered or scaled independently, or whether a simple business change routinely requires orchestrating many of them.
- Establish concrete costs or restrictions from artifacts: mandatory multi-service deployment, extra network hops on essential operations, duplicated runtime infrastructure, unnecessary operational fan-out or broad regression/release coordination. Corroborate performance and production impact with measurements where available.
- Ask which independent scaling, team ownership, availability, data isolation, regulatory or release needs motivated the boundaries. If the repository does not reveal these constraints, report the evidence gap instead of guessing that the original architecture was fashion-driven.
- Distinguish from AR-032, which diagnoses overly chatty _business-request_ choreography, and AR-035, which diagnoses _forced unrelated artifact replacement_. Do not duplicate a finding when those more specific signals capture the same root cause.`,
    remediation: `Reassess the actual bounded contexts, deployment ownership, required scaling ratios, failure isolation and release cadence. When separation brings no proportionate benefit, consolidate coupled services into a cohesive service or modular monolith while retaining explicit internal interfaces and replaceable modules. If distribution is necessary, improve contract isolation, deployment independence and observability rather than merging for its own sake. Evaluate before/after release blast radius, operational cost and latency; preserve data ownership and compatibility during any transition.`,
    exceptions: `Separate deployables may be justified by organizational ownership, regulatory/data-residency boundaries, security isolation, independent resource profiles, heterogeneous runtimes or explicit fault containment even with initially small workloads. A deliberately temporary migration architecture or deliberately coordinated release can be appropriate. The use of containers, microservices or remote calls alone is never sufficient evidence.`,
    supportingPublications: ['secure-by-design', 'microservices-antipatterns-pitfalls'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'secure-by-design',
    'microservices-antipatterns-pitfalls',
] as const satisfies readonly SignalSetSlug[];
export default signal;
