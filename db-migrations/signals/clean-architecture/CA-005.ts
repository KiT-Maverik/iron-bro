import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'unnecessary-remote-service-boundary',
    name: 'Unnecessary Remote Service Boundary',
    summary:
        'Cohesive components are forced into separate network services without a justified deployment, isolation or scaling need, adding measurable operational and development complexity.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['backend', 'infrastructure'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `Operations that belong to a cohesive, closely coordinated unit have been separated into independently hosted services **without** a supported need for distinct scaling, deployment, ownership, security or failure isolation. Their ordinary work therefore requires network protocols, service discovery, startup-order coordination and distributed failure handling that an in-process or independently built module boundary could provide more simply. The defect is an avoidable remote execution boundary with **actual cost**, not a service's size, architecture label, or the fact that a system has multiple processes.`,
    consequences: `- Routine changes require synchronized service-contract updates, configuration or deployment orchestration across services that otherwise change together.
- Network latency, partial failures, retries and operational observability expand the critical path without a compensating isolation or scalability benefit.
- Local tests and development require extra service environments and startup choreography, slowing feedback and complicating failures.`,
    detection: `1. Identify a pair or group of services with frequent synchronous calls, tightly shared business invariants, coordinated edits or lockstep releases. Map the real data flows, cross-service transaction needs, deployment topology and team ownership.
2. Establish what separate deployment, reliability, security, resource scaling or organizational requirement **actually necessitates** the remote boundary. Prefer evidence from measured workload, independent release cadence, fault isolation or compliance over speculative 'future scale'.
3. Compare an in-process modular, plugin, package or shared-deployment alternative. Estimate actual latency, failure modes, test setup, operational runbooks, deploy steps and resource consumption. Verify that removing the remote boundary would preserve a meaningful architectural contract.
4. Confirm a concrete avoidable burden. Network calls alone are not a finding, nor is a monolith a requirement. Distinguish **AR-009** (generic speculative abstraction), **CA-002** (missing independently consumable release contract), and **CA-003** (cycles preventing separate components). Report the strongest root cause.

**Concrete deployment counterexamples (Chapters 17–18):** in one source example, adopting three networked tiers for a system that ultimately ran on one server made adding a simple field require coordinated changes to multiple objects, messages and protocol handlers; another forced a small sales-contact operation through a service registry and unrelated mandatory fields. Verify such actual edit/setup cost and the absence of the anticipated scaling requirement. Chapter 18 distinguishes function-call boundaries in a monolith or dynamically linked component from IPC and remote services with serialization and latency; the physical cost should be assessed from the actual topology rather than assumed from the label 'service'.

**Required-service exception (Chapter 25):** the Hunt the Wumpus example deliberately moves shared multiplayer player management to a server while per-player movement remains local. When reviewing a remote boundary, check for such actual shared-state, multi-client coordination or server-side control requirements before proposing consolidation. The source is a hypothetical design case, not empirical proof that its deployment would outperform alternatives.`,
    remediation: `Keep the logical policy/use-case boundary but choose the least costly **required physical decoupling mode**. When independent services are not justified, consolidate runtime deployment into one process or co-deployed unit while preserving cohesive module contracts. Move only genuinely independently scalable, secure or deployable units behind remote interfaces. If a service is retained, define narrow contracts, explicit ownership and reliable startup/failure policies, and test representative operational constraints. Do not undertake an expensive rewrite merely to satisfy a preferred deployment style.

**Proportionate remedy:** retain source-level or separately packaged component boundaries while consolidating physical execution only if independent process/network deployment is not required; do not conflate necessary domain modularity with remote transport. If the remote boundary remains justified, **CA-006** investigates excessive round trips independently.

When remote ownership is justified by real multi-client state or security constraints, keep the service boundary and refine its protocol rather than forcing in-process consolidation. Compare **CA-006** if the remaining exchange is unnecessarily chatty.`,
    exceptions: `Separate network services can be necessary for independent scaling, multi-language runtimes, hard security/trust boundaries, organizational ownership, regional availability, failure isolation or regulated workloads. A remotely hosted third-party API cannot simply be made local. Different phases of the same product can legitimately use different deployment modes. A single service can be small or large; line count and the word 'microservice' are not diagnostic.`,
    supportingPublications: ['clean-architecture'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-architecture'] as const satisfies readonly SignalSetSlug[];
export default signal;
