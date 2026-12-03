import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source signals/designing-data-intensive-applications/DDIA-021.md; early-release provenance in adjacent notes. */
const signal = {
    slug: 'ddia-two-phase-commit-coordinator-has-no-recoverable-decision-log',
    name: 'Two-Phase Commit Coordinator Has No Recoverable Decision Log',
    summary:
        'A distributed transaction coordinator may lose or fail to recover prepare/commit decisions while participant transactions remain prepared and hold locks.',
    source: 'ai',
    category: 'RLB',
    areas: ['database'],
    problem:
        'A workflow uses a two-phase commit or XA-style coordinator whose durable state, replication or recovery path is not protected to the level needed for a required distributed atomicity guarantee. After participants prepare, a coordinator loss can strand in-doubt transactions and prevent safe rollback or commit decisions.',
    consequences:
        '- Participants can retain locks indefinitely, blocking otherwise healthy transactions.\n- Operators may be forced into dangerous manual transaction resolution with incomplete provenance.',
    detection:
        "- Locate coordinator configuration, durable decision log, transaction identifiers, participant list, recovery procedures and actual failure-tolerance requirement. Confirm that every participant's prepared transaction can be correlated with a recoverable coordinator decision.\n- Exercise at least two crash boundaries: after some/all participants prepare but **before** the commit/abort decision becomes durable, and after a decision is durably recorded but **before** every participant learns it. Recover the coordinator and verify that it safely decides or re-drives completion without unilateral participant commit/abort.\n- Check whether in-doubt transactions are observable, how long locks remain held and whether an operator can perform documented recovery after coordinator storage loss. A temporary coordinator outage alone does not prove an unrecoverable decision-log defect.\n- Do not condemn 2PC itself or demand replication beyond the promised availability/recovery target; managed systems may provide the needed persistence internally.",
    remediation:
        '- Make coordinator decision records durable/recoverable with appropriate replication, persistent logs and recovery procedures; observe in-doubt transaction counts and lock age.\n- When distributed atomicity is not a requirement, consider a well-defined saga/outbox or other workflow that explicitly tolerates compensations and partial states. Do not present compensation as atomic rollback.',
    exceptions:
        '- Small coordinated systems with accepted downtime and carefully bounded recovery may use simpler coordinators.\n- A managed database/platform may implement fully recoverable 2PC internally; verify its contracts rather than reconstructing it.',
    supportingPublications: ['designing-data-intensive-applications'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['designing-data-intensive-applications'] as const satisfies readonly SignalSetSlug[];
export default signal;
