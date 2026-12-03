import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/tooling/TL-002.md; annotation provenance in adjacent notes. */
const signal = {
    slug: 'tooling-hardcoded-file-enumeration',
    name: 'Hardcoded File Enumeration',
    summary: 'Scripts maintain explicit file lists instead of discovering relevant files through supported patterns.',
    source: 'human',
    category: 'EFC',
    areas: ['tooling'],
    problem: 'Test or build scripts enumerate a fixed set of filenames despite new files being added over time.',
    consequences: '- New files silently escape the intended check while maintainers must update scripts manually.',
    detection: 'Inspect test/build configurations, package scripts and maintenance jobs for explicit lists of individual files. Add or identify a realistic new file matching the intended suite scope, and verify whether discovery includes it without a manual config edit. Compare runner glob semantics, exclusions and execution order; do not flag a deliberately fixed smoke suite, allowlist or ordered migration. If tests are actually skipped, separately assess test-coverage ownership rather than double-reporting TE-005.',
    remediation: 'Use the existing runner\'s file discovery or a scoped glob matched to source conventions. Preserve required exclusions, performance tiers and special ordering explicitly. Add a small new-file discovery regression and inspect both local and CI invocations so the suite grows as intended.',
    exceptions: 'An explicitly limited suite or ordered migration can legitimately enumerate files.',
    supportingPublications: null,
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
