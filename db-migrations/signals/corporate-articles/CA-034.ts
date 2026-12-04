import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/corporate-articles/CA-034.md; see adjacent provenance notes. */
const signal = {
    slug: 'corporate-generated-database-migration-excluded-from-review',
    name: 'Generated Database Migration Excluded from Review',
    summary:
        'Review tooling excludes schema-changing database migrations solely because they are marked as generated or match generic ignored-file filters.',
    source: 'ai',
    category: 'SEC',
    areas: ['ci-cd', 'database', 'tooling'],
    problem:
        'An AI reviewer or diff filtering pipeline removes files with `@generated` markers, migration tool headers or known generated paths before determining whether they contain review-critical database changes. An executable DDL or data migration can therefore bypass checks for destructive schema operations, compatibility, reversibility or data safety, although such migrations are operationally consequential.',
    consequences:
        '- Destructive or incompatible schema changes may reach production without the required migration-specific review.\n- Migration ordering, rollback assumptions, locking risk or data-loss hazards can be missed even though the PR received a general review.\n- Review coverage metrics can misleadingly report complete change review despite excluded high-impact files.',
    detection:
        '- Compare all changed database migration paths with generated-file ignore patterns and the effective set consumed by required review gates (not just an optional AI reviewer).\n- Inspect whether the canonical schema diff, generated SQL, backfill, rollback plan, deployment ordering, compatibility and operational impact are covered by other mandatory checks. Record which specific obligation is missing.\n- Exercise the filter with a representative generated migration containing risky DDL and an equivalent handwritten migration; verify both are routed to the appropriate gate.\n- Report only an unintentional required-coverage gap. Exclusion from one optional reviewer is legitimate when a dedicated required migration review owns the same risk.',
    remediation:
        '- Exempt database/schema migrations and other risk-bearing generated artifacts from blanket generated-file exclusions when they require human/AI review.\n- Route migration changes through appropriate schema diff inspection, compatibility and safety checks; prioritize deterministic validation for mechanical hazards.\n- Add a regression test for the review inclusion policy and surface any deliberately unreviewed changed paths in the PR summary.',
    exceptions:
        '- Generated artifacts that are fully and verifiably derived from a separately reviewed canonical schema may not need duplicate textual review if equivalent operational risks are checked.\n- An intentionally scoped AI reviewer can skip migrations when a dedicated mandatory migration gate owns them and cannot be silently bypassed.',
    supportingPublications: ['article-cloudflare-ai-code-review'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-cloudflare'] as const satisfies readonly SignalSetSlug[];
export default signal;
