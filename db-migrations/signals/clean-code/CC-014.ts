import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed editorial seed from signals/clean-code/CC-014.md; database identity is allocated on import. */
const signal = {
    slug: 'unverified-uniqueness-assumption-in-data-retrieval',
    name: 'Unverified Uniqueness Assumption in Data Retrieval',
    summary:
        'Code treats a result as unique without a contract or constraint guaranteeing uniqueness, silently choosing an arbitrary matching record.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['database', 'api'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "An operation requires a unique record but retrieves an arbitrary or first matching item from a query that may legally return several results. The implementation encodes the assumption 'there will only be one' without enforcing or verifying it. A missing order can independently make the chosen row unstable. This is a focused application of Clean Code G26's call for precise assumptions.",
    consequences:
        '- Duplicate data silently produces incorrect updates, permissions decisions, or payments.\n- Results can vary as indexes, query plans, data volume, or insertion order change.\n- An upstream integrity regression remains hidden because the consumer accepts the first match.',
    detection:
        'Determine whether the domain operation actually requires exactly one record, at most one, or deliberately any matching record. Inspect query filters, schema uniqueness constraints (including composite keys and partial-index predicates), repository contracts, and duplicate-handling branches. Reproduce two matches where possible; compare first-only queries, limits, and missing deterministic order. **Confirm** that uniqueness is neither established nor checked for the relevant scope. Do not report when the schema proves the invariant or the API explicitly chooses an arbitrary item.',
    remediation:
        'Enforce a domain-appropriate database uniqueness constraint when the invariant is globally required. Otherwise fetch enough evidence to detect multiple matches and surface an explicit ambiguity error, or define a deterministic selection rule if multiple rows are valid. Add regression tests for no match, one match, and duplicates where those cases can occur. Handle migration and existing duplicate data before introducing a new unique constraint.',
    exceptions:
        'Queries backed by a verified unique key, documented at-most-one relationships, intentionally sampled records, and properly ordered top-N selection do not require duplicate errors. Some eventual-consistency systems cannot guarantee global uniqueness; document and implement their specific conflict semantics instead.',
    supportingPublications: ['clean-code-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-code-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
