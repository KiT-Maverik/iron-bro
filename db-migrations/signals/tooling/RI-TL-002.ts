import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/tooling/RI-TL-002.md; annotation provenance in adjacent notes. */
const signal = {
    slug: 'tooling-deployment-or-restore-overwrites-live-environment-configuration',
    name: 'Deployment or Restore Overwrites Live Environment Configuration',
    summary:
        'A release, rollback or restore replaces current environment settings because mutable production configuration shares a lifecycle with installation files.',
    source: 'ai',
    category: 'RLB',
    areas: ['tooling', 'infrastructure'],
    problem:
        'Live environment-specific settings are stored inside installation/release directories or restored indiscriminately from a stale artifact. Deploying a new build, copying an install tree or restoring a backup can overwrite current network routes, addresses, feature toggles or security settings.',
    consequences:
        '- A harmless code deployment changes production behavior or reconnects a service to an outdated backend.\n- Restoration can silently roll back sensitive policies and operational changes even when the application binaries are correct.',
    detection:
        '- Trace write/replace behavior for deploy scripts, container image filesystems, configuration overlays, secret mounts, backups and rollback commands.\n- Find which values are intended to survive a binary upgrade, and reproduce a safe staged deploy/restore with changed environment configuration to observe whether current settings persist.\n- Do not flag immutable configuration-as-code simply because it ships with a release: versioned desired-state config updated intentionally and atomically can be the correct deployment model.',
    remediation:
        '- Treat binaries and environment-specific mutable configuration as independently managed concerns, or deploy both through explicit versioned, validated desired-state releases.\n- Ensure restore/rollback replays approved live config policies deliberately, rather than copying old trees without reconciliation; add an integration test for persistence across upgrade and rollback.',
    exceptions:
        '- Fully immutable infrastructure with audited, versioned configuration updates may intentionally replace all settings during deployment; the risk exists when the replacement is unintended relative to ownership and rollback policy.',
    supportingPublications: ['release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['release-it-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
