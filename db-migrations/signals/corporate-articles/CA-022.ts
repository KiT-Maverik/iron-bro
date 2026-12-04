import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/corporate-articles/CA-022.md; see adjacent provenance notes. */
const signal = {
    slug: 'corporate-incorrect-dataset-field-migration',
    name: 'Incorrect Dataset Field Migration',
    summary:
        'A code or query migration maps an old dataset field to a non-equivalent target without verified source-to-target semantics.',
    source: 'ai',
    category: 'CRS',
    areas: ['data-pipelines', 'types', 'tests'],
    problem:
        'Agent-authored migration changes column names or expressions by guesswork across old and new dataset schemas. Similar-looking fields can have different meaning, granularity, nullability or population. Build success and a syntactically valid query do not establish semantic equivalence.',
    consequences:
        '- Aggregations and downstream business logic can silently change meaning.\n- Incorrect but valid pipelines may propagate corrupted analytics broadly.',
    detection:
        '- Enumerate old field names, new candidate fields and every affected query/macro, then obtain authoritative semantic mappings from dataset owners, catalogs or migration specifications.\n- Compare units, entity granularity, nullability, partition semantics, aggregations, retention and filter behavior, not just matching column names. Use representative before/after datasets and assert business-level outputs.\n- Distinguish a provably wrong field mapping from an unresolved mapping choice awaiting domain review. A syntactically valid query does not verify semantic equivalence.',
    remediation:
        '- Use curated explicit field-mapping tables and test representative before/after outputs, including edge cases and data quality.\n- Leave ambiguous fields unchanged with actionable review markers and relevant migration docs until a domain owner approves the mapping.',
    exceptions:
        '- Intentional breaking schema changes need migration-specific business decisions, not automatic field equivalence.\n- A verified mapping may require transformation, not a one-to-one rename.',
    supportingPublications: ['article-atspotify-4-background-coding-agents-dataset-migrations-honk-part-4'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-spotify'] as const satisfies readonly SignalSetSlug[];
export default signal;
