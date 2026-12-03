import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Security review from signals/security/SBD-SE-002.md, not a verified production incident. */
const signal = {
    slug: 'security-sensitive-domain-values-persisted-by-unintended-generic-serialization',
    name: 'Sensitive Domain Values Persisted by Unintended Generic Serialization',
    summary:
        'Secret-bearing domain objects enter generic session, cache, or persistence serialization paths that retain confidential values outside their intended security boundary.',
    source: 'ai',
    category: SignalCategoryCode.SEC,
    areas: ['backend', 'database'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'An object holding a password, credential, personal identifier, or similarly restricted value is retained in a general-purpose user session, cache, snapshot, job payload or object graph that a framework may serialize for restart, replication, persistence or debugging. Developers rely on the object\'s normal accessors or visibility assumptions and fail to account for indirect serialization that records raw secrets outside the approved storage and retention policy.\n\nThe recurring defect is an **unreviewed serialization or persistence boundary containing sensitive values**, not the use of a particular web server or the absence of a specific "read-once" class.',
    consequences:
        '- Confidential values may appear in session snapshots, replicated cache payloads, backups or framework-managed persistence files with broader access and retention than intended.\n- Adding a sensitive field to an existing model can silently expand the data stored by downstream infrastructure that serializes the complete object.\n- Disabling an ordinary logging path may not stop leaks through unrelated infrastructure-managed serialization.',
    detection:
        '1. Identify objects that contain sensitive raw values and follow their references into sessions, caches, generic serialization, queued jobs, monitoring snapshots and framework-managed lifecycle hooks.\n2. Inspect actual serializers and persistence configuration, including field-level exclusions, custom serialization hooks, framework restart behavior, encryption and access controls. Account for serializer choices that bypass normal getters or `toString`.\n3. With synthetic secrets only, test representative session persistence, process restart or cache backup paths where feasible. Compare the effective stored fields and retention/access scope with the security policy.\n4. Report when sensitive values are unexpectedly retained or replicated beyond their authorized lifetime or audience. Mere use of a secret in process memory, or a serializer class that cannot access it, is not sufficient.\n5. If the only issue is an API response disclosure, use SE-013; if the only issue is diagnostic output, use SE-004. Do not issue duplicate reports for the same leak.',
    remediation:
        'Minimize sensitive fields in generally serialized objects and sessions; retain a non-sensitive identifier and retrieve restricted data only where required. Define explicit safe DTOs or serialization exclusions for necessary persistence, and verify framework-managed shutdown/restart behavior. Restrict storage, access and retention; use encryption as an additional control, not a substitute for data minimization. A limited-consumption wrapper, redacted representation or deliberately nonserializable type may help catch accidental use, but is a design option rather than a universal requirement.',
    exceptions:
        'Encryption keys, tokens or regulated identifiers sometimes must persist for a defined workflow; use narrowly scoped approved storage with an explicit lifecycle and authorized consumers. Framework-managed sessions that never serialize secrets, or cache objects containing only non-sensitive projections, are not findings.',
    supportingPublications: ['secure-by-design'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['secure-by-design'] as const satisfies readonly SignalSetSlug[];
export default signal;
