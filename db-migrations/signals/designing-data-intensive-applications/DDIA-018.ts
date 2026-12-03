import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Source signals/designing-data-intensive-applications/DDIA-018.md; early-release provenance in adjacent notes. */
const signal = {
    slug: 'ddia-live-database-backup-mixes-incompatible-committed-snapshots',
    name: 'Live Database Backup Mixes Incompatible Committed Snapshots',
    summary:
        'A backup scans a database while writes continue without capturing one consistent snapshot or recoverable change position across its contents.',
    source: 'ai',
    category: 'RLB',
    areas: ['database', 'data-pipelines'],
    problem:
        'A long-running backup or export copies different tables, files or partitions at different logical times. Concurrent transfers and linked updates can therefore yield a restored database state that never existed, even though every copied record was committed at the moment it was read.',
    consequences:
        '- Restored balances, references or derived counters may disagree irreversibly.\n- A nominally successful backup can conceal a recovery-time integrity failure.',
    detection:
        "- Inspect backup tooling, snapshot/transaction boundaries, WAL/redo capture, cross-partition timestamps and the consistency guarantee of each supported database engine.\n- Create a concurrent multi-record update while backing up; restore to an isolated environment and check cross-record invariants and the intended point-in-time recovery target.\n- Do not infer inconsistency solely from 'online backup'; database-native consistent snapshots or coordinated log replay may already ensure valid restoration.",
    remediation:
        '- Use database-supported consistent snapshots or a coordinated snapshot-plus-log strategy for all required data sources; retain the change-log range needed to restore to a shared point in time.\n- Run periodic restore drills verifying cross-table and cross-partition invariants, not merely archive readability.',
    exceptions:
        '- An explicitly best-effort analytical export with documented weak consistency can be acceptable when not used for transactional disaster recovery.\n- Databases with built-in online snapshot/backup guarantees may require no application change.',
    supportingPublications: ['designing-data-intensive-applications'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['designing-data-intensive-applications'] as const satisfies readonly SignalSetSlug[];
export default signal;
