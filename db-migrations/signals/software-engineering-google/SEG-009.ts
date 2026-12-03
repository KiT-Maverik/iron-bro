import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/software-engineering-google/SEG-009.md (original ID SEG-009). */
const signal = {
    slug: 'repository-code-search-silently-omits-required-results',
    name: 'Repository Code Search Silently Omits Required Results',
    summary:
        'A code-search facility used for exhaustive investigation silently excludes in-scope files, matches or recent revisions, producing misleading negative results.',
    source: 'ai',
    category: SignalCategoryCode.EFC,
    areas: ['tooling', 'repository'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'A repository-wide code-search index or querying interface is treated as exhaustive for refactoring, ownership analysis or usage discovery, while its actual corpus, freshness or result limits omit eligible source matches without a discoverable indication. Ranked results, intentionally skipped file types and delayed indexing can be useful trade-offs; the defect is presenting a partial answer as sufficient evidence that an in-scope symbol, call site or dependency does not exist.',
    consequences:
        '- An agent changes or deletes an API after failing to discover real consumers, causing avoidable regressions.\n- Engineers conclude that a legacy implementation is unused or that a required migration is complete, even though the search missed reachable code.\n- Stale references and index lag generate incorrect follow-up edits or misleading incident investigations.',
    detection:
        '1. Identify an actual workflow that requires comprehensive search (for example, renaming a public symbol, finding all direct callers or establishing migration completion) and the tool or search endpoint on which it relies.\n2. Read index inclusion/exclusion rules, branch/revision scope, ignored paths, size limits, query result caps, pagination and indexing freshness guarantees. Distinguish intentionally searchable subsets from an asserted all-code view.\n3. Compare a representative query with the authoritative source tree or a complete search over the _same revision_, using known-in-scope fixtures or a recent added symbol. Verify whether a relevant result is absent or silently truncated, and whether the user/agent can detect that limitation.\n4. Report only a consequential unannounced coverage or freshness gap for the intended workflow; a merely slower search, known intentional binary exclusion or top-N relevance mode used for browsing is not proof of a defect.\n\n**Overlap:** TL-002 concerns fragile explicit file enumeration in scripts generally; TE-005 concerns omitted **test execution**. SEG-009 concerns misleading **source-search results**. A code-search tool need not be perfect for every corpus and use, but exhaustive refactoring must have a trustworthy complete mode or a declared fallback.',
    remediation:
        'Align indexing rules and search completeness with the claimed workflow. Expose the indexed revision, excluded scopes, result truncation and freshness state; support an exhaustive mode or a reliable full-corpus fallback for migration and refactoring. Update index scheduling or inclusion rules where confirmed in-scope source is missing. Test index completeness against a representative authoritative file set and verify the previously missed query.',
    exceptions:
        'Binary assets, generated bundles, archived revisions and intentionally excluded workspaces can remain outside the index if the scope is explicit and relevant users have another means to search them when needed. A relevance-ranked lookup that never promises exhaustive results is valid for ordinary navigation. Small projects may rely on standard IDE search or command-line tools without a custom indexing service.',
    supportingPublications: ['software-engineering-at-google'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['software-engineering-at-google'] as const satisfies readonly SignalSetSlug[];
export default signal;
