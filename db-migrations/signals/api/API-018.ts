import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Typed editorial review of signals/api/API-018.md; no database-generated identities. */
const signal = {
    slug: 'cross-collection-list-conceals-unreachable-sources',
    name: 'Cross-Collection List Conceals Unreachable Sources',
    summary:
        'A federated or cross-collection list silently omits unavailable partitions while presenting its results as complete.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['api', 'backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A list endpoint merges items from multiple regions, tenants, shards or upstream services. When a source cannot be queried, the handler returns the accessible subset under ordinary success semantics without a detectable partial-results flag or another documented way for callers to discover the omission.',
    consequences:
        '- Users and synchronization clients mistake a partial list for a complete inventory and may delete, overwrite or omit important items.\n- Retries of the same request are not triggered because no missing-source information is exposed.',
    detection:
        '- Confirm the endpoint promises cross-source completeness or explicitly permits partial results. Identify independently failing source reads and how their errors affect the returned collection and pagination tokens.\n- Simulate an unavailable region or partition while others remain healthy. Compare status, response metadata and paginated traversal with the actual set of sources and check whether inaccessible scopes are disclosed in an appropriately non-sensitive form.\n- Distinguish this from API-014 (per-item failures in a batch mutation). Do not report when the API fails the entire list instead, or when partial results are clearly indicated by its documented contract.',
    remediation:
        '- Fail the request when complete results are required, or explicitly report partial completeness and unreachable scopes with safe, bounded metadata.\n- Ensure subsequent pages and retry behavior do not silently conceal recovered or missing sources; preserve authorization boundaries.',
    exceptions:
        '- Search results, monitoring feeds and other best-effort aggregates may intentionally tolerate partial results when this is visible to consumers and consistent with the API contract.',
    supportingPublications: ['google-aip-159', 'google-aip-217'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-google'] as const satisfies readonly SignalSetSlug[];
export default signal;
