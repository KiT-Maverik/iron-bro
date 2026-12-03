import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/database/DB-023.md. Historical DB-023 is not a database key. */
const signal = {
    slug: 'database-audit-critical-database-changes-bypass-required-history',
    name: 'Audit-Critical Database Changes Bypass Required History',
    summary:
        'Required persistent change history fails to cover every permitted mutation path or loses the actor and state needed to reconstruct an audit event.',
    source: 'ai',
    category: SignalCategoryCode.SEC,
    areas: ['database'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'An entity has an actual business, regulatory or incident-investigation requirement to retain certain insert, update or delete history, but audit events are produced only by a subset of callers or do not preserve required old/new state, identity or attribution. Batch jobs, direct SQL, triggers, maintenance scripts or alternate services may change data without generating a corresponding record.',
    consequences:
        'Missing or unattributed changes prevent reconstruction of authorized modifications and tampering investigations. Reports based on the incomplete history can be misleading even while the authoritative data appears correct.',
    detection:
        "- Establish **which entities, fields, actions and actor information** the system explicitly promises to audit; do not assume every table requires a full log.\n- Trace every permitted writer to the corresponding audit mechanism, including database routines, automated jobs and bulk operations. Identify whether history and authoritative mutation commit together, or how independent pipelines recover from failure.\n- Verify actual change detection and row images for inserts, updates and deletions; check how service-to-database actor context is transmitted without conflating the connection's technical account with the human principal.\n- Test representative mutations through separate writers and an audit-write failure. Confirm a meaningful required event can disappear or lose required context before raising a finding. A generic request log does not necessarily prove a durable history contract.",
    remediation:
        'Place auditing at an authoritative boundary that captures all relevant mutation paths: database trigger, versioned temporal table, transactional outbox/CDC, or shared write service with enforced access. Validate what each mechanism actually records: CDC and temporal history often capture row changes but do not automatically retain the initiating business actor or semantic operation. Capture only required fields, actor, time and change identity, ensure atomicity or auditable recovery, and test bypass paths. Specify retention, tamper protection and access controls as the actual audit contract requires.',
    exceptions:
        'Systems without a change-history requirement should not be flagged merely for not using triggers. Event sourcing, temporal tables, provider audit services and controlled append-only logs may meet the requirement without custom tables. Certain service operations legitimately have only a system identity; audit scope, privacy and storage budgets matter.',
    supportingPublications: ['refactoring-databases'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['refactoring-databases'] as const satisfies readonly SignalSetSlug[];
export default signal;
