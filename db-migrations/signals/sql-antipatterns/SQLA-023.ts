import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/sql-antipatterns/SQLA-023.md; source-only identifier not persisted. */
const signal = {
    slug: 'surrogate-identity-reassigned-to-fill-sequence-gaps',
    name: 'Surrogate Identity Reassigned to Fill Sequence Gaps',
    summary:
        'Existing surrogate keys are renumbered or retired identifiers reused merely to make the sequence contiguous, violating identity stability.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['database'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'An identifier allocation or cleanup routine treats gaps in generated primary keys as missing rows and fills them by recycling deleted keys or renumbering existing entities. The key is used as stable identity by other records, external consumers or historical reports.',
    consequences:
        'Old references may silently resolve to different entities; audit history and cached links become misleading. Renumbering requires cascading changes and gap-filling allocation can create avoidable contention.',
    detection:
        'Inspect key-generation and cleanup scripts for first-unused-ID selection, sequence resets or updates to surrogate keys. Trace foreign keys, external IDs, events, caches and historical reports. Confirm that references can outlive reassignment or that maintenance imposes unjustified operational cost. Gaps themselves are not defects.',
    remediation:
        'Preserve stable surrogate identities and use database-native or otherwise concurrency-safe allocation. Use a distinct business numbering scheme or deterministic result-set row numbers when required; estimate exhaustion using actual type range and allocation rate. For a justified identity migration, maintain a verified mapping and coordinate all consumers.',
    exceptions:
        'A closed-world migration with no surviving old references may legitimately remap IDs. Business identifiers with explicit change or reuse rules are different from meaningless surrogate keys. DB-006 covers allocation races, not semantic identity reuse; CA-023 (PR #34) covers compatibility of serialized code identifiers.',
    supportingPublications: ['sql-antipatterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['sql-antipatterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
