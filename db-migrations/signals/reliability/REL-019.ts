import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/reliability/REL-019.md. No database-managed fields. */
const signal = {
    slug: 'critical-workflow-state-exists-only-on-a-failover-prone-node',
    name: 'Critical Workflow State Exists Only on a Failover-Prone Node',
    summary:
        'A high-availability workflow requires volatile instance-local state that a replacement node cannot recover after failover.',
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
        "A service promises continuity across node failover, but a necessary intermediate transaction or user workflow state is kept only in a node's volatile memory with no durable handoff, replay or recovery contract. Readdressing requests through a virtual endpoint cannot migrate this application state.",
    consequences:
        '- A failed node can silently discard uncommitted progress or force users to restart consequential workflows even when healthy replicas exist.\n- A load balancer may report a successful failover while transaction semantics are broken or ambiguous.',
    detection:
        '- Identify critical state needed across requests, connection/transaction lifetimes, failover guarantees and where state is stored. Test controlled node loss while a workflow is partway complete.\n- Check whether durable databases, external session stores, event logs, idempotent client recovery or allowed restart semantics already satisfy the contract.\n- Do not flag every local cache or transient object: require an explicit, material continuity guarantee and state with no valid recovery. REL-011 instead concerns the size/replication cost of _stored_ sessions.\n\n**Ephemeral-storage lifetime check (Software Engineering at Google, Chapter 25):** for a promised recoverable job or acknowledged operation, trace not only in-process variables but also scratch directories and container-local filesystem writes. Verify whether the state is kept when a scheduler replaces the instance on a different host and whether a durable checkpoint, replayable queue or attached volume restores it. A disposable cache or explicitly restartable operation is not an unprotected workflow state.',
    remediation:
        '- Persist necessary durable checkpoints outside one node, or implement safe replay, idempotency and explicit restart semantics appropriate to the workflow.\n- Validate that failover handling does not double-apply side effects and that clients receive honest status about incomplete operations.',
    exceptions:
        '- Stateless operations and workflows explicitly permitted to restart after a failure do not need cross-node state migration. Strong consistency may require refusing automatic continuation in ambiguous cases.',
    supportingPublications: [
        'secure-by-design',
        'software-engineering-at-google',
        'designing-data-intensive-applications',
        'release-it-1e',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'secure-by-design',
    'software-engineering-at-google',
    'designing-data-intensive-applications',
    'release-it-1e',
] as const satisfies readonly SignalSetSlug[];
export default signal;
